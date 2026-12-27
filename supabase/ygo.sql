-- Contas, saves e salas do jogo. Já aplicado no projeto Supabase Claude_Projects.
-- Num projeto novo: create schema if not exists private; e a extensão pgcrypto em "extensions".
create table public.ygo_contas (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique check (usuario ~ '^[a-z0-9_.-]{3,20}$'),
  nome text not null,
  senha text not null,
  recuperacao text not null,
  falhas int not null default 0,
  bloqueado_ate timestamptz,
  vitorias int not null default 0,
  derrotas int not null default 0,
  criado timestamptz not null default now()
);
create table public.ygo_sessoes (
  token text primary key,
  conta uuid not null references public.ygo_contas(id) on delete cascade,
  expira timestamptz not null default now() + interval '180 days'
);
create index ygo_sessoes_conta on public.ygo_sessoes(conta);
create table public.ygo_saves (
  conta uuid primary key references public.ygo_contas(id) on delete cascade,
  dados jsonb not null,
  versao bigint not null default 1,
  atualizado timestamptz not null default now()
);
create table public.ygo_salas (
  id uuid primary key default gen_random_uuid(),
  codigo text not null,
  anfitriao uuid not null references public.ygo_contas(id) on delete cascade,
  visitante uuid references public.ygo_contas(id) on delete cascade,
  privada boolean not null default false,
  estado text not null default 'aberta' check (estado in ('aberta','jogo','fim')),
  deck_anfitriao jsonb not null,
  deck_visitante jsonb,
  vencedor smallint,
  visto_anfitriao timestamptz not null default now(),
  visto_visitante timestamptz,
  criado timestamptz not null default now()
);
create unique index ygo_salas_codigo_aberta on public.ygo_salas(codigo) where estado <> 'fim';
create index ygo_salas_anf on public.ygo_salas(anfitriao);
create index ygo_salas_vis on public.ygo_salas(visitante);
create table public.ygo_msgs (
  id bigint generated always as identity primary key,
  sala uuid not null references public.ygo_salas(id) on delete cascade,
  de smallint not null,
  dados jsonb not null
);
create index ygo_msgs_sala on public.ygo_msgs(sala, id);

alter table public.ygo_contas enable row level security;
alter table public.ygo_sessoes enable row level security;
alter table public.ygo_saves enable row level security;
alter table public.ygo_salas enable row level security;
alter table public.ygo_msgs enable row level security;
revoke all on public.ygo_contas, public.ygo_sessoes, public.ygo_saves, public.ygo_salas, public.ygo_msgs from anon, authenticated;

-- uso interno
create function private.ygo_hash(p text) returns text language sql immutable set search_path = '' as
$$ select encode(extensions.digest(p, 'sha256'), 'hex') $$;
create function private.ygo_conta(p_token text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare c uuid;
begin
  select conta into c from public.ygo_sessoes where token = private.ygo_hash(coalesce(p_token,'')) and expira > now();
  if c is null then raise exception 'SESSAO' using errcode = 'P0001'; end if;
  return c;
end $$;
create function private.ygo_sessao(p_conta uuid) returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from public.ygo_sessoes where conta = p_conta and expira < now();
  insert into public.ygo_sessoes(token, conta) values (private.ygo_hash(t), p_conta);
  return t;
end $$;
revoke all on function private.ygo_hash(text), private.ygo_conta(text), private.ygo_sessao(uuid) from public, anon, authenticated;

create function public.ygo_criar_conta(p_usuario text, p_nome text, p_senha text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u text := lower(trim(p_usuario)); c uuid; cod text;
begin
  if u !~ '^[a-z0-9_.-]{3,20}$' then return jsonb_build_object('erro','Usuário: 3 a 20 letras, números, ponto, hífen ou _.'); end if;
  if length(coalesce(p_senha,'')) < 6 or length(p_senha) > 72 then return jsonb_build_object('erro','A senha precisa ter de 6 a 72 caracteres.'); end if;
  if (select count(*) from public.ygo_contas where criado > now() - interval '1 hour') >= 30 then return jsonb_build_object('erro','Muitas contas novas agora. Tente mais tarde.'); end if;
  cod := upper(substr(encode(extensions.gen_random_bytes(8),'hex'),1,12));
  begin
    insert into public.ygo_contas(usuario, nome, senha, recuperacao)
      values (u, left(coalesce(nullif(trim(p_nome),''), u), 20), extensions.crypt(p_senha, extensions.gen_salt('bf', 9)), private.ygo_hash(cod)) returning id into c;
  exception when unique_violation then return jsonb_build_object('erro','Esse usuário já existe.'); end;
  return jsonb_build_object('token', private.ygo_sessao(c), 'usuario', u, 'recuperacao', cod);
end $$;

create function public.ygo_entrar(p_usuario text, p_senha text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ygo_contas;
begin
  select * into r from public.ygo_contas where usuario = lower(trim(p_usuario)) for update;
  if not found then return jsonb_build_object('erro','Usuário ou senha incorretos.'); end if;
  if r.bloqueado_ate > now() then return jsonb_build_object('erro','Muitas tentativas. Espere alguns minutos.'); end if;
  if r.senha <> extensions.crypt(coalesce(p_senha,''), r.senha) then
    update public.ygo_contas set falhas = case when falhas >= 7 then 0 else falhas + 1 end,
      bloqueado_ate = case when falhas >= 7 then now() + interval '10 minutes' end where id = r.id;
    return jsonb_build_object('erro','Usuário ou senha incorretos.');
  end if;
  update public.ygo_contas set falhas = 0, bloqueado_ate = null where id = r.id;
  return jsonb_build_object('token', private.ygo_sessao(r.id), 'usuario', r.usuario);
end $$;

create function public.ygo_recuperar(p_usuario text, p_codigo text, p_senha text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ygo_contas; cod text;
begin
  if length(coalesce(p_senha,'')) < 6 or length(p_senha) > 72 then return jsonb_build_object('erro','A senha precisa ter de 6 a 72 caracteres.'); end if;
  select * into r from public.ygo_contas where usuario = lower(trim(p_usuario)) for update;
  if not found or r.bloqueado_ate > now() then return jsonb_build_object('erro','Usuário ou código incorretos.'); end if;
  if r.recuperacao <> private.ygo_hash(upper(regexp_replace(coalesce(p_codigo,''),'\s','','g'))) then
    update public.ygo_contas set falhas = case when falhas >= 7 then 0 else falhas + 1 end,
      bloqueado_ate = case when falhas >= 7 then now() + interval '10 minutes' end where id = r.id;
    return jsonb_build_object('erro','Usuário ou código incorretos.');
  end if;
  cod := upper(substr(encode(extensions.gen_random_bytes(8),'hex'),1,12));
  update public.ygo_contas set senha = extensions.crypt(p_senha, extensions.gen_salt('bf', 9)), recuperacao = private.ygo_hash(cod), falhas = 0 where id = r.id;
  delete from public.ygo_sessoes where conta = r.id;
  return jsonb_build_object('token', private.ygo_sessao(r.id), 'usuario', r.usuario, 'recuperacao', cod);
end $$;

create function public.ygo_sair(p_token text) returns void language sql security definer set search_path = '' as
$$ delete from public.ygo_sessoes where token = private.ygo_hash(p_token) $$;

create function public.ygo_save_ler(p_token text, p_so_versao boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token); r public.ygo_saves;
begin
  select * into r from public.ygo_saves where conta = c;
  if not found then return jsonb_build_object('versao', 0); end if;
  return jsonb_build_object('versao', r.versao, 'atualizado', r.atualizado) || case when p_so_versao then '{}'::jsonb else jsonb_build_object('dados', r.dados) end;
end $$;

-- grava só se ninguém gravou por cima (p_base = versão que o aparelho conhecia); p_forcar ignora o conflito
create function public.ygo_save_gravar(p_token text, p_dados jsonb, p_base bigint, p_forcar boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token); v bigint;
begin
  if jsonb_typeof(p_dados) <> 'object' or length(p_dados::text) > 600000 then return jsonb_build_object('erro','Save inválido.'); end if;
  select versao into v from public.ygo_saves where conta = c for update;
  if v is null then insert into public.ygo_saves(conta, dados) values (c, p_dados) on conflict (conta) do nothing; return jsonb_build_object('versao', 1); end if;
  if v <> p_base and not p_forcar then return jsonb_build_object('conflito', true, 'versao', v); end if;
  update public.ygo_saves set dados = p_dados, versao = v + 1, atualizado = now() where conta = c;
  return jsonb_build_object('versao', v + 1);
end $$;

-- ---------- salas online ----------
create function private.ygo_deck_ok(d jsonb) returns boolean language sql immutable set search_path = '' as
$$ select case when jsonb_typeof(d->'main') = 'array' and jsonb_typeof(d->'extra') = 'array'
     then jsonb_array_length(d->'main') between 40 and 60 and jsonb_array_length(d->'extra') <= 15 and length(d::text) < 4000 else false end $$;
revoke all on function private.ygo_deck_ok(jsonb) from public, anon, authenticated;

create function public.ygo_sala_criar(p_token text, p_deck jsonb, p_privada boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token); cod text; s uuid; abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if not private.ygo_deck_ok(p_deck) then return jsonb_build_object('erro','Deck inválido.'); end if;
  delete from public.ygo_salas where criado < now() - interval '1 day' or (estado = 'aberta' and visto_anfitriao < now() - interval '2 minutes');
  update public.ygo_salas set estado = 'fim' where estado <> 'fim' and (anfitriao = c or visitante = c);
  for i in 1..20 loop
    select string_agg(substr(abc, 1 + get_byte(b, k) % 31, 1), '') into cod from (select extensions.gen_random_bytes(5) b) x, generate_series(0,4) k;
    begin
      insert into public.ygo_salas(codigo, anfitriao, deck_anfitriao, privada) values (cod, c, p_deck, p_privada) returning id into s;
      return jsonb_build_object('sala', s, 'codigo', cod);
    exception when unique_violation then null; end;
  end loop;
  return jsonb_build_object('erro','Não deu para criar a sala. Tente de novo.');
end $$;

create function public.ygo_sala_entrar(p_token text, p_codigo text, p_deck jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token); r public.ygo_salas;
begin
  if not private.ygo_deck_ok(p_deck) then return jsonb_build_object('erro','Deck inválido.'); end if;
  select * into r from public.ygo_salas where codigo = upper(trim(p_codigo)) and estado = 'aberta' for update;
  if not found or r.visto_anfitriao < now() - interval '2 minutes' then return jsonb_build_object('erro','Sala não encontrada ou já fechada.'); end if;
  if r.anfitriao = c then return jsonb_build_object('erro','Você não pode entrar na sua própria sala.'); end if;
  update public.ygo_salas set visitante = c, deck_visitante = p_deck, estado = 'jogo', visto_visitante = now() where id = r.id;
  return jsonb_build_object('sala', r.id);
end $$;

create function public.ygo_salas_abertas(p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('codigo', s.codigo, 'nome', a.nome, 'v', a.vitorias, 'd', a.derrotas) order by s.criado desc)
    from (select * from public.ygo_salas where estado = 'aberta' and not privada and anfitriao <> c and visto_anfitriao > now() - interval '30 seconds' order by criado desc limit 20) s
    join public.ygo_contas a on a.id = s.anfitriao), '[]'::jsonb);
end $$;

-- lado do jogador na sala: 0 anfitrião, 1 visitante
create function private.ygo_lado(p_token text, p_sala uuid) returns smallint language plpgsql stable security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token); l smallint;
begin
  select case when anfitriao = c then 0 when visitante = c then 1 end into l from public.ygo_salas where id = p_sala;
  if l is null then raise exception 'SALA' using errcode = 'P0001'; end if;
  return l;
end $$;
revoke all on function private.ygo_lado(text, uuid) from public, anon, authenticated;

create function public.ygo_sala_ver(p_token text, p_sala uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l smallint := private.ygo_lado(p_token, p_sala);
begin
  return (select jsonb_build_object('lado', l, 'estado', s.estado, 'codigo', s.codigo, 'vencedor', s.vencedor,
      'anfitriao', jsonb_build_object('nome', a.nome, 'v', a.vitorias, 'd', a.derrotas),
      'visitante', case when b.id is not null then jsonb_build_object('nome', b.nome, 'v', b.vitorias, 'd', b.derrotas) end)
      || case when l = 0 then jsonb_build_object('decks', jsonb_build_array(s.deck_anfitriao, s.deck_visitante)) else '{}'::jsonb end
    from public.ygo_salas s join public.ygo_contas a on a.id = s.anfitriao left join public.ygo_contas b on b.id = s.visitante where s.id = p_sala);
end $$;

create function public.ygo_msg_enviar(p_token text, p_sala uuid, p_dados jsonb) returns bigint language plpgsql security definer set search_path = '' as $$
declare l smallint := private.ygo_lado(p_token, p_sala); i bigint;
begin
  if length(p_dados::text) > 200000 then raise exception 'GRANDE' using errcode = 'P0001'; end if;
  if (select count(*) from public.ygo_msgs where sala = p_sala) > 8000 then raise exception 'LIMITE' using errcode = 'P0001'; end if;
  insert into public.ygo_msgs(sala, de, dados) values (p_sala, l, p_dados) returning id into i;
  return i;
end $$;

create function public.ygo_msg_ler(p_token text, p_sala uuid, p_desde bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l smallint := private.ygo_lado(p_token, p_sala); s public.ygo_salas;
begin
  update public.ygo_salas set visto_anfitriao = case when l = 0 then now() else visto_anfitriao end,
    visto_visitante = case when l = 1 then now() else visto_visitante end where id = p_sala returning * into s;
  return jsonb_build_object('estado', s.estado, 'vencedor', s.vencedor,
    'ausente', extract(epoch from now() - coalesce(case when l = 0 then s.visto_visitante else s.visto_anfitriao end, now()))::int,
    'msgs', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'd', m.dados) order by m.id) from (select * from public.ygo_msgs where sala = p_sala and de <> l and id > p_desde order by id limit 60) m), '[]'::jsonb));
end $$;

-- fim do duelo. O anfitrião informa o vencedor; quem ficou pode vencer por abandono (mais de 60 s sem sinal); qualquer um pode desistir.
create function public.ygo_sala_fim(p_token text, p_sala uuid, p_vencedor smallint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l smallint := private.ygo_lado(p_token, p_sala); s public.ygo_salas; aus int;
begin
  select * into s from public.ygo_salas where id = p_sala for update;
  if s.estado = 'fim' then return jsonb_build_object('vencedor', s.vencedor); end if;
  if s.estado = 'aberta' then delete from public.ygo_salas where id = p_sala; return jsonb_build_object('fechada', true); end if;
  aus := extract(epoch from now() - coalesce(case when l = 0 then s.visto_visitante else s.visto_anfitriao end, now()));
  if l = 1 and p_vencedor = 1 and aus < 60 then return jsonb_build_object('erro','O oponente ainda está na sala.'); end if;
  update public.ygo_salas set estado = 'fim', vencedor = p_vencedor where id = p_sala;
  if p_vencedor in (0,1) then
    update public.ygo_contas set vitorias = vitorias + 1 where id = case when p_vencedor = 0 then s.anfitriao else s.visitante end;
    update public.ygo_contas set derrotas = derrotas + 1 where id = case when p_vencedor = 0 then s.visitante else s.anfitriao end;
  end if;
  return jsonb_build_object('vencedor', p_vencedor);
end $$;

create function public.ygo_ranking(p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := private.ygo_conta(p_token);
begin
  return jsonb_build_object(
    'eu', (select jsonb_build_object('nome', nome, 'v', vitorias, 'd', derrotas) from public.ygo_contas where id = c),
    'top', coalesce((select jsonb_agg(jsonb_build_object('nome', t.nome, 'v', t.vitorias, 'd', t.derrotas)) from (select * from public.ygo_contas where vitorias + derrotas > 0 order by vitorias - derrotas desc, vitorias desc limit 10) t), '[]'::jsonb));
end $$;

revoke all on function public.ygo_criar_conta(text,text,text), public.ygo_entrar(text,text), public.ygo_recuperar(text,text,text), public.ygo_sair(text), public.ygo_save_ler(text,boolean), public.ygo_save_gravar(text,jsonb,bigint,boolean),
  public.ygo_sala_criar(text,jsonb,boolean), public.ygo_sala_entrar(text,text,jsonb), public.ygo_salas_abertas(text), public.ygo_sala_ver(text,uuid), public.ygo_msg_enviar(text,uuid,jsonb), public.ygo_msg_ler(text,uuid,bigint), public.ygo_sala_fim(text,uuid,smallint), public.ygo_ranking(text) from public, authenticated;
grant execute on function public.ygo_criar_conta(text,text,text), public.ygo_entrar(text,text), public.ygo_recuperar(text,text,text), public.ygo_sair(text), public.ygo_save_ler(text,boolean), public.ygo_save_gravar(text,jsonb,bigint,boolean),
  public.ygo_sala_criar(text,jsonb,boolean), public.ygo_sala_entrar(text,text,jsonb), public.ygo_salas_abertas(text), public.ygo_sala_ver(text,uuid), public.ygo_msg_enviar(text,uuid,jsonb), public.ygo_msg_ler(text,uuid,bigint), public.ygo_sala_fim(text,uuid,smallint), public.ygo_ranking(text) to anon;
