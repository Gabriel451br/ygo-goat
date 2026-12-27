# servidor falso com o mesmo contrato das funções ygo_* (para testar sem internet)
import json, uuid, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
U={};T={};S={};R={};N=[0]
def f(n,a):
    if n=='criar_conta':
        if a['p_usuario'] in U: return {'erro':'Esse usuário já existe.'}
        U[a['p_usuario']]=dict(nome=a['p_nome'] or a['p_usuario'],senha=a['p_senha'],v=0,d=0,rec='ABCDEF123456'); t=uuid.uuid4().hex; T[t]=a['p_usuario']; return {'token':t,'usuario':a['p_usuario'],'recuperacao':'ABCDEF123456'}
    if n=='entrar':
        if U.get(a['p_usuario'],{}).get('senha')!=a['p_senha']: return {'erro':'Usuário ou senha incorretos.'}
        t=uuid.uuid4().hex; T[t]=a['p_usuario']; return {'token':t,'usuario':a['p_usuario']}
    u=T.get(a['p_token'])
    if not u: return 'SESSAO'
    if n=='save_ler':
        s=S.get(u); 
        if not s: return {'versao':0}
        return {'versao':s['v'],**({} if a.get('p_so_versao') else {'dados':s['d']})}
    if n=='save_gravar':
        s=S.get(u)
        if not s: S[u]={'v':1,'d':a['p_dados']}; return {'versao':1}
        if s['v']!=a['p_base'] and not a['p_forcar']: return {'conflito':True,'versao':s['v']}
        s['v']+=1; s['d']=a['p_dados']; return {'versao':s['v']}
    if n=='sala_criar':
        i=uuid.uuid4().hex; R[i]=dict(cod='ABCDE',a=u,b=None,e='aberta',da=a['p_deck'],db=None,m=[],venc=None,t=[time.time(),time.time()]); return {'sala':i,'codigo':'ABCDE'}
    if n=='sala_entrar':
        for i,r in R.items():
            if r['cod']==a['p_codigo'].upper() and r['e']=='aberta': r.update(b=u,db=a['p_deck'],e='jogo'); return {'sala':i}
        return {'erro':'Sala não encontrada ou já fechada.'}
    if n=='salas_abertas': return [{'codigo':r['cod'],'nome':U[r['a']]['nome'],'v':0,'d':0} for r in R.values() if r['e']=='aberta' and r['a']!=u]
    if n=='ranking': return {'eu':{'nome':U[u]['nome'],'v':U[u]['v'],'d':U[u]['d']},'top':[]}
    if n=='sair': return None
    r=R[a['p_sala']]; l=0 if r['a']==u else 1
    if n=='sala_ver': return {'lado':l,'estado':r['e'],'codigo':r['cod'],'vencedor':r['venc'],'anfitriao':{'nome':U[r['a']]['nome']},'visitante':r['b'] and {'nome':U[r['b']]['nome']},**({'decks':[r['da'],r['db']]} if l==0 else {})}
    if n=='msg_enviar': N[0]+=1; r['m'].append((N[0],l,a['p_dados'])); return N[0]
    if n=='msg_ler': r['t'][l]=time.time(); return {'estado':r['e'],'vencedor':r['venc'],'ausente':int(time.time()-r['t'][1-l]),'msgs':[{'id':i,'d':d} for i,q,d in r['m'] if q!=l and i>a['p_desde']][:60]}
    if n=='sala_fim': r['e']='fim'; r['venc']=a['p_vencedor']; return {'vencedor':a['p_vencedor']}
class H(BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def cab(s,c): s.send_response(c); [s.send_header(k,v) for k,v in {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'}.items()]; s.end_headers()
    def do_OPTIONS(s): s.cab(200)
    def do_POST(s):
        a=json.loads(s.rfile.read(int(s.headers['Content-Length']))); r=f(s.path.split('ygo_')[-1],a)
        if r=='SESSAO': s.cab(400); s.wfile.write(b'{"message":"SESSAO"}'); return
        s.cab(200); s.wfile.write(json.dumps(r).encode())
ThreadingHTTPServer(('127.0.0.1',8790),H).serve_forever()
