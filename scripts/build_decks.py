"""Gera public/data/decks.json com decks prontos do formato GOAT (abril de 2005).
Uso: python3 -I build_decks.py <public_dir>
"""
import json, sys
pub = sys.argv[1]
pool = json.load(open(f'{pub}/data/cartas_goat.json', encoding='utf-8'))
by = {c['nome'].lower(): c for c in pool}

STAPLES = [('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Premature Burial', 1),
           ('Snatch Steal', 1), ('Delinquent Duo', 1), ('Nobleman of Crossout', 1), ('Brain Control', 1), ('Mirror Force', 1),
           ('Ring of Destruction', 1), ('Torrential Tribute', 1), ('Call of the Haunted', 1)]

DECKS = {
 'goat': ('Goat Control (meta 2005)', [('Scapegoat', 1), ('Metamorphosis', 1), ('Airknight Parshath', 1), ('Tsukuyomi', 1), ('Sangan', 1), ('Breaker the Magical Warrior', 1), ('Tribe-Infecting Virus', 1), ('Black Luster Soldier - Envoy of the Beginning', 1), ('Chaos Sorcerer', 1), ('D.D. Warrior Lady', 1), ('Morphing Jar', 1), ('Magician of Faith', 2), ('Exiled Force', 1), ('Thousand-Eyes Idol', 1), ('Asura Priest', 1), ('Spirit Reaper', 1), ('Book of Moon', 2), ('Graceful Charity', 1), ('Pot of Greed', 1), ('Nobleman of Crossout', 1), ('Snatch Steal', 1), ('Delinquent Duo', 1), ('Premature Burial', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Brain Control', 1), ('Swords of Revealing Light', 1), ('Enemy Controller', 1), ('Smashing Ground', 1), ('Reinforcement of the Army', 1), ('Torrential Tribute', 1), ('Ring of Destruction', 1), ('Call of the Haunted', 1), ('Sakuretsu Armor', 2), ('Mirror Force', 1), ('Waboku', 1), ('Cyber Jar', 1)],
          [('Thousand-Eyes Restrict', 1), ('Dark Balter the Terrible', 1), ('Gatling Dragon', 1)]),
 'chaoswarrior': ('Guerreiros do Caos (meta 2005)', [('Black Luster Soldier - Envoy of the Beginning', 1), ('Chaos Sorcerer', 1), ('D.D. Warrior Lady', 1), ('Exiled Force', 1), ('Blade Knight', 2), ('Mystic Swordsman LV2', 2), ('Breaker the Magical Warrior', 1), ('Sangan', 1), ('Tribe-Infecting Virus', 1), ('Magician of Faith', 1), ('Tsukuyomi', 1), ('Spirit Reaper', 1), ('Airknight Parshath', 1), ('Jinzo', 1), ('D.D. Assailant', 1), ('Reinforcement of the Army', 2), ('Book of Moon', 1), ('Smashing Ground', 1), ('Swords of Revealing Light', 1), ('Sakuretsu Armor', 2), ('Bottomless Trap Hole', 1), ('Mataza the Zapper', 1), ('Dust Tornado', 1)] + STAPLES, []),
 'flip': ('Controle Flip (meta 2005)', [('Magician of Faith', 2), ('Tsukuyomi', 1), ('Morphing Jar', 1), ('Cyber Jar', 1), ('Night Assailant', 2), ('Sangan', 1), ('Spirit Reaper', 2), ('Breaker the Magical Warrior', 1), ('Tribe-Infecting Virus', 1), ('Chaos Sorcerer', 1), ('Black Luster Soldier - Envoy of the Beginning', 1), ('Old Vindictive Magician', 2), ('Book of Moon', 2), ('Swords of Revealing Light', 1), ('Smashing Ground', 1), ('Scapegoat', 1), ('Sakuretsu Armor', 2), ('Solemn Judgment', 1), ('Dust Tornado', 1), ('Waboku', 1), ('Enemy Controller', 1)] + STAPLES, []),
 'zumbi': ('Zumbis (meta 2005)', [('Pyramid Turtle', 3), ('Vampire Lord', 2), ('Ryu Kokki', 2), ('Despair from the Dark', 2), ('Spirit Reaper', 2), ('Sangan', 1), ('Patrician of Darkness', 1), ('Regenerating Mummy', 1), ('Tribe-Infecting Virus', 1), ('Magician of Faith', 1), ('Book of Life', 2), ('Card of Safe Return', 1), ('Smashing Ground', 1), ('Swords of Revealing Light', 1), ('Sakuretsu Armor', 2), ('Reckless Greed', 1), ('Dust Tornado', 1), ('Book of Moon', 1), ('Enemy Controller', 1)] + STAPLES, []),
 'guerreiro': ('Toolbox de Guerreiros (meta 2005)', [('Command Knight', 2), ('Marauding Captain', 2), ('D.D. Warrior Lady', 1), ('Exiled Force', 1), ('Blade Knight', 2), ('Mystic Swordsman LV2', 1), ('Don Zaloog', 2), ('D.D. Assailant', 1), ('Breaker the Magical Warrior', 1), ('Sangan', 1), ('Spirit Reaper', 1), ('Reinforcement of the Army', 2), ('The Warrior Returning Alive', 1), ('Fusion Sword Murasame Blade', 1), ('Book of Moon', 1), ('Swords of Revealing Light', 1), ('Sakuretsu Armor', 2), ('Bottomless Trap Hole', 1), ('Mataza the Zapper', 1), ('Dust Tornado', 1), ('Enemy Controller', 1)] + STAPLES, []),
 'monarca': ('Monarcas (meta 2005)', [('Zaborg the Thunder Monarch', 2), ('Thestalos the Firestorm Monarch', 2), ('Mobius the Frost Monarch', 2), ('Nimble Momonga', 2), ('Giant Rat', 2), ('Mystic Tomato', 2), ('Dust Tornado', 1), ('Waboku', 1), ('Sangan', 1), ('Spirit Reaper', 1), ('Magician of Faith', 1), ('D.D. Warrior Lady', 1), ('Tribe-Infecting Virus', 1), ('Breaker the Magical Warrior', 1), ('Scapegoat', 1), ('Soul Exchange', 1), ('Book of Moon', 1), ('Enemy Controller', 1), ('Swords of Revealing Light', 1), ('Sakuretsu Armor', 2)] + STAPLES, []),
 'queima': ('Queima e Bloqueio (stall burn)', [('Lava Golem', 1), ('Stealth Bird', 2), ('Des Koala', 3), ('Dark Room of Nightmare', 2), ('Ojama Trio', 2), ('Spirit Reaper', 2), ('Magician of Faith', 2), ('Morphing Jar', 1), ('Sangan', 1), ('Cyber Jar', 1), ('Wave-Motion Cannon', 2), ('Messenger of Peace', 1), ('Level Limit - Area B', 2), ('Swords of Revealing Light', 1), ('Gravity Bind', 2), ('Ceasefire', 1), ('Just Desserts', 2), ('Secret Barrel', 2), ('Solemn Wishes', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Mirror Force', 1), ('Ring of Destruction', 1), ('Torrential Tribute', 1), ('Call of the Haunted', 1), ('Magic Cylinder', 1)], []),
 'coveiro': ('Guardiões do Túmulo (Gravekeeper)', [("Gravekeeper's Spy", 3), ("Gravekeeper's Assailant", 2), ("Gravekeeper's Curse", 2), ("Gravekeeper's Guard", 1), ("Gravekeeper's Spear Soldier", 2), ("Gravekeeper's Chief", 1), ("Gravekeeper's Servant", 2), ('Dust Tornado', 1), ('Waboku', 1), ('Sangan', 1), ('Spirit Reaper', 1), ('Magician of Faith', 1), ('Breaker the Magical Warrior', 1), ('Necrovalley', 3), ('Book of Moon', 1), ('Swords of Revealing Light', 1), ('Royal Tribute', 1), ('Sakuretsu Armor', 2)] + STAPLES[:9] + [('Mirror Force', 1), ('Ring of Destruction', 1), ('Torrential Tribute', 1), ('Bottomless Trap Hole', 1)], []),
 'yugi': ('Yugi — Reino dos Duelistas (casual)', [('Dark Magician', 1), ('Celtic Guardian', 2), ('Beaver Warrior', 2), ('Giant Soldier of Stone', 2), ('Feral Imp', 2), ('Summoned Skull', 2), ('Gaia The Fierce Knight', 1), ('Curse of Dragon', 1), ('Mystical Elf', 2), ('Silver Fang', 2), ('Kuriboh', 2), ('Big Shield Gardna', 1), ('Magician of Faith', 1), ('Premature Burial', 1), ('Mystical Space Typhoon', 1), ('Fissure', 1), ('Pot of Greed', 1), ('Swords of Revealing Light', 1), ('Book of Secret Arts', 2), ('Polymerization', 2), ('Spellbinding Circle', 1), ('Trap Hole', 2), ('Dragon Capture Jar', 1), ('Waboku', 2), ('Mirror Force', 1), ('Sakuretsu Armor', 2), ('Magic Cylinder', 1)], [('Gaia the Dragon Champion', 1)]),
 'kaiba': ('Kaiba — Dragões (casual)', [('Blue-Eyes White Dragon', 3), ('Lord of D.', 2), ('Battle Ox', 2), ('Kaiser Sea Horse', 2), ('Rude Kaiser', 2), ('La Jinn the Mystical Genie of the Lamp', 2), ('Saggi the Dark Clown', 2), ('Ryu-Kishin Powered', 2), ('Hitotsu-Me Giant', 2), ('X-Head Cannon', 2), ('Judge Man', 1), ('The Flute of Summoning Dragon', 2), ('Premature Burial', 1), ('Fissure', 1), ('Pot of Greed', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Enemy Controller', 1), ('Stop Defense', 1), ('Shadow Spell', 2), ('Interdimensional Matter Transporter', 1), ('Trap Hole', 2), ('Negate Attack', 2), ('Ring of Destruction', 1), ('Megamorph', 1)], []),
 'joey': ('Joey — Olhos Vermelhos (casual)', [('Red-Eyes Black Dragon', 2), ('Kojikocy', 2), ('Masaki the Legendary Swordsman', 2), ('Lady Panther', 1), ('Dust Tornado', 1), ('Flame Swordsman', 1), ('Axe Raider', 2), ('Time Wizard', 1), ('Baby Dragon', 2), ('Swamp Battleguard', 2), ('Lava Battleguard', 2), ('Little-Winguard', 2), ('Gearfried the Iron Knight', 1), ('Polymerization', 2), ('Graceful Dice', 1), ('Skull Dice', 1), ('Shield & Sword', 1), ('Legendary Sword', 1), ('Pot of Greed', 1), ('Premature Burial', 1), ('Mystical Space Typhoon', 1), ('Waboku', 2), ('Magic Cylinder', 1), ('Trap Hole', 2), ('Mirror Force', 1), ('Sakuretsu Armor', 2), ('Reinforcements', 2)], [('Thousand Dragon', 1), ('Black Skull Dragon', 1)]),
}

out, ok = {}, True
for k, (nome, main, extra) in DECKS.items():
    ids, cnt, falta = [], {}, []
    for n, q in main:
        c = by.get(n.lower())
        if not c or c['limite'] == 0: falta.append(n); continue
        q2 = min(q, c['limite'] - cnt.get(c['id'], 0))
        if q2 < q: falta.append(f'{n} (limite {c["limite"]})')
        cnt[c['id']] = cnt.get(c['id'], 0) + q2; ids += [c['id']] * q2
    ex = []
    for n, q in extra:
        c = by.get(n.lower())
        if c and c['limite'] > 0: ex += [c['id']] * min(q, c['limite'])
        else: falta.append(n)
    if falta: print('AVISO', k, falta)
    if not 40 <= len(ids) <= 60: print('TAMANHO', k, len(ids)); ok = False
    out[k] = {'nome': nome, 'main': ids, 'extra': ex}
json.dump(out, open(f'{pub}/data/decks.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('decks:', {k: len(v['main']) for k, v in out.items()})
