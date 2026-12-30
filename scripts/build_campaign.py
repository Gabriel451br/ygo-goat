"""Gera public/data/campanha.json: decks iniciais, arquétipos (com trilha de recompensas por nível),
oponentes da história, duelistas extras (missões, ilha, duelistas de rua) e tabelas de drop.
Uso: python3 -I build_campaign.py <public_dir>
"""
import json, random, sys

pub = sys.argv[1]
pool = json.load(open(f'{pub}/data/cartas_goat.json', encoding='utf-8'))
by_name = {c['nome']: c for c in pool}
por_id = {c['id']: c for c in pool}
legais = [c for c in pool if c['limite'] > 0]
avisos = []

def carta(nome):
    c = by_name.get(nome)
    if not c:
        raise SystemExit(f'carta não encontrada: {nome}')
    return c

def ids(lista):
    out = []
    for nome, q in lista:
        c = carta(nome)
        if q > c['limite']:
            raise SystemExit(f'acima do limite: {nome}')
        out += [c['id']] * q
    return out

STARTERS = {
    'coracao': {
        'nome': 'Coração das Cartas', 'tema': 'Guerreiros e magos equilibrados, fácil de jogar.', 'cor': '#7b3fa0',
        'destaque': 'Celtic Guardian',
        'main': [('Celtic Guardian', 2), ('Beaver Warrior', 2), ('Giant Soldier of Stone', 2), ('Feral Imp', 2), ('Mystical Elf', 2),
                 ('Silver Fang', 2), ('Kuriboh', 1), ('Masaki the Legendary Swordsman', 2), ('Kojikocy', 2), ('D. Human', 1),
                 ('Sonic Maid', 1), ('Wattkid', 2), ('Dark King of the Abyss', 2), ('Maiden of the Moonlight', 1),
                 ('Book of Secret Arts', 2), ('Legendary Sword', 2), ('Dian Keto the Cure Master', 1), ('Hinotama', 2), ('Dark-Piercing Light', 1),
                 ('Waboku', 2), ('Castle Walls', 2), ('Reinforcements', 2), ('Trap Hole', 1), ('Ancient Telescope', 1)],
        'bonus': [('Neo the Magic Swordsman', 1), ('Gazelle the King of Mythical Beasts', 1), ('Sword of Dark Destruction', 1), ('Dark Energy', 1),
                  ('Magician of Faith', 1), ('Fairy\'s Gift', 1), ('Shield & Sword', 1), ('Reinforcements', 1), ('Rogue Doll', 1), ('Gravedigger Ghoul', 1)],
    },
    'dragao': {
        'nome': 'Fúria do Dragão', 'tema': 'Dragões e monstros de ATK alto, mais agressivo.', 'cor': '#1f3f7a',
        'destaque': 'Koumori Dragon',
        'main': [('Koumori Dragon', 2), ('Blackland Fire Dragon', 2), ('Lesser Dragon', 2), ('Baby Dragon', 2),
                 ('Winged Dragon, Guardian of the Fortress #1', 2), ('Petit Dragon', 1), ('Battle Ox', 2), ('Hitotsu-Me Giant', 2),
                 ('Ryu-Kishin', 2), ('Saggi the Dark Clown', 1), ('Crawling Dragon', 1), ('Lord of D.', 1), ('Ogre of the Black Shadow', 2), ('Tyhone', 2),
                 ('Dragon Treasure', 2), ('Ookazi', 2), ('Stop Defense', 1), ('Sparks', 2), ('Dian Keto the Cure Master', 1), ('Mountain', 1),
                 ('Castle Walls', 1), ('Trap Hole', 1), ('Ultimate Offering', 2), ('Reinforcements', 2), ('Just Desserts', 1)],
        'bonus': [('Sky Dragon', 1), ('Tyhone #2', 1), ('Yamadron', 1), ('The Flute of Summoning Dragon', 1), ('Rude Kaiser', 1),
                  ('Darkfire Dragon', 1), ('Hyozanryu', 1), ('Dragon Capture Jar', 1), ('Polymerization', 1), ('Hinotama', 1)],
    },
    'natureza': {
        'nome': 'Força da Natureza', 'tema': 'Feras, insetos e plantas com o campo Floresta.', 'cor': '#3f7a3a',
        'destaque': 'Mystic Horseman',
        'main': [('Mystic Horseman', 2), ('Frenzied Panda', 2), ('Bean Soldier', 2), ('Giant Flea', 2), ('Flying Kamakiri #2', 2),
                 ('Kuwagata α', 2), ('Killer Needle', 2), ('Silver Fang', 2), ('Pale Beast', 1), ('Darkworld Thorns', 2), ('Mystical Sheep #2', 1),
                 ('Hercules Beetle', 1), ('Trent', 1), ('Larvas', 2),
                 ('Forest', 2), ('Beast Fangs', 2), ('Insect Imitation', 1), ('Red Medicine', 1), ('Sparks', 2), ('Rain of Mercy', 1),
                 ('Waboku', 1), ('Castle Walls', 2), ('Reinforcements', 2), ('Trap Hole', 1), ('Gift of The Mystical Elf', 1)],
        'bonus': [('Leogun', 1), ('Hunter Spider', 1), ('Girochin Kuwagata', 1), ('Queen of Autumn Leaves', 1), ('Mother Grizzly', 1),
                  ('Mystic Tomato', 1), ('Man-Eater Bug', 1), ('Insect Barrier', 1), ('Beast Fangs', 1), ('Forest', 1)],
    },
}

# ---------------------------------------------------------------------------------------------
# Arquétipos: o jogador escolhe um ativo; a cada nível sobe e ganha as próximas cartas da trilha dele.
# kit = cartas ganhas ao desbloquear; trilha = (nível mínimo, carta, quantidade)
ARQUETIPOS = {
    'coracao': {'nome': 'Guerreiros e Magos', 'icone': '⚔️', 'kit': [], 'desbloqueio': 'Deck inicial',
        'trilha': [(2, 'Gemini Elf', 1), (3, 'Big Shield Gardna', 1), (4, 'Marauding Captain', 1), (5, 'Command Knight', 1),
                   (6, 'Gaia The Fierce Knight', 1), (7, 'Curse of Dragon', 1), (8, 'Swords of Revealing Light', 1), (9, 'Gemini Elf', 1),
                   (10, 'Blade Knight', 1), (12, 'Breaker the Magical Warrior', 1), (13, 'Exiled Force', 1), (14, 'Marauding Captain', 1),
                   (16, 'D.D. Warrior Lady', 1), (18, 'Mystic Swordsman LV2', 1), (20, 'Goblin Attack Force', 1), (22, 'Black Luster Soldier - Envoy of the Beginning', 1)]},
    'dragao': {'nome': 'Dragões', 'icone': '🐉', 'kit': [], 'desbloqueio': 'Deck inicial',
        'trilha': [(2, 'Luster Dragon', 1), (3, 'Masked Dragon', 1), (4, 'Spear Dragon', 1), (5, 'Luster Dragon', 1), (6, 'Stamping Destruction', 1),
                   (7, 'Kaiser Glider', 1), (8, 'Luster Dragon #2', 1), (9, 'Masked Dragon', 1), (10, "Dragon's Gunfire", 1), (12, 'Twin-Headed Behemoth', 1),
                   (13, 'Armed Dragon LV3', 1), (14, 'Armed Dragon LV5', 1), (16, 'Luster Dragon #2', 1), (18, 'Armed Dragon LV7', 1),
                   (20, 'Horus the Black Flame Dragon LV4', 1), (22, 'Horus the Black Flame Dragon LV6', 1)]},
    'natureza': {'nome': 'Feras e Plantas', 'icone': '🌿', 'kit': [], 'desbloqueio': 'Deck inicial',
        'trilha': [(2, 'Nimble Momonga', 1), (3, 'Mystic Tomato', 1), (4, 'Enraged Battle Ox', 1), (5, 'Big Koala', 1), (6, 'Nimble Momonga', 1),
                   (7, 'Gazelle the King of Mythical Beasts', 1), (8, 'Des Kangaroo', 1), (9, 'Mystic Tomato', 1), (10, 'Rainbow Flower', 1),
                   (12, 'Master of Oz', 1), (13, 'Nimble Momonga', 1), (14, 'Enraged Battle Ox', 1), (16, 'Giant Rat', 1),
                   (18, 'Neko Mane King', 1), (20, 'Buster Rancher', 1), (22, 'Sangan', 1)]},
    'magos': {'nome': 'Magos de Yugi', 'icone': '🔮', 'desbloqueio': 'Missão: Lições do Yugi',
        'kit': [('Dark Magician', 1), ('Magician of Faith', 1), ('Old Vindictive Magician', 1), ('Mystical Elf', 1), ('Gemini Elf', 1),
                ('Spellbinding Circle', 1), ('Magical Hats', 1), ('Apprentice Magician', 1), ('Dark Magic Attack', 1)],
        'trilha': [(1, 'Skilled Dark Magician', 1), (2, 'Magical Marionette', 1), (3, 'Apprentice Magician', 1), (4, 'Thousand Knives', 1),
                   (5, 'Royal Magical Library', 1), (6, 'Dark Magician Girl', 1), (7, "Sage's Stone", 1), (8, 'Magician of Faith', 1),
                   (9, 'Breaker the Magical Warrior', 1), (10, 'Chaos Command Magician', 1), (12, 'Mage Power', 1), (14, 'Dark Magician', 1),
                   (16, 'Magical Plant Mandragola', 1), (18, 'Pitch-Black Power Stone', 1), (20, 'Dark Magician Girl', 1), (24, 'Black Luster Soldier - Envoy of the Beginning', 1)]},
    'joey': {'nome': 'Coragem de Joey', 'icone': '🎲', 'desbloqueio': 'Missão: Treino com o Joey',
        'kit': [('Red-Eyes Black Dragon', 1), ('Axe Raider', 1), ('Time Wizard', 1), ('Baby Dragon', 1), ('Swamp Battleguard', 1),
                ('Lava Battleguard', 1), ('Polymerization', 1), ('Graceful Dice', 1), ('Skull Dice', 1), ('Thousand Dragon', 1), ('Salamandra', 1)],
        'trilha': [(1, 'Little-Winguard', 1), (2, 'Gearfried the Iron Knight', 1), (3, 'Garoozis', 1), (4, 'Flame Swordsman', 1),
                   (5, "Black Dragon's Chick", 1), (6, 'Metalmorph', 1), (7, 'Red-Eyes Black Metal Dragon', 1), (8, 'Summoned Skull', 1),
                   (9, 'Black Skull Dragon', 1), (10, 'Gearfried the Iron Knight', 1), (12, 'Goblin Attack Force', 1), (14, 'Red-Eyes Black Dragon', 1),
                   (16, 'Scapegoat', 1), (18, 'Jinzo', 1), (20, 'Exiled Force', 1), (22, 'Command Knight', 1)]},
    'zumbis': {'nome': 'Mortos-Vivos', 'icone': '💀', 'desbloqueio': 'Missão: Noite no cemitério',
        'kit': [('Armored Zombie', 1), ('Dragon Zombie', 1), ('Clown Zombie', 1), ('Pumpking the King of Ghosts', 1), ('The 13th Grave', 1),
                ('Pyramid Turtle', 1), ('Book of Life', 1), ('Call of the Mummy', 1), ('Yami', 1)],
        'trilha': [(1, 'Master Kyonshee', 1), (2, 'Pyramid Turtle', 1), (3, 'Vampire Lady', 1), (4, 'Double Coston', 1), (5, 'Vampire Lord', 1),
                   (6, 'Regenerating Mummy', 1), (7, 'Spirit Reaper', 1), (8, 'Ryu Kokki', 1), (9, 'Card of Safe Return', 1), (10, 'Patrician of Darkness', 1),
                   (12, 'Despair from the Dark', 1), (14, 'Dark Dust Spirit', 1), (16, 'Vampire Lord', 1), (18, 'Fushioh Richie', 1),
                   (20, 'Spirit of the Pharaoh', 1), (24, 'Vampire Genesis', 1)]},
    'maquinas': {'nome': 'Máquinas', 'icone': '⚙️', 'desbloqueio': 'Missão: Recorde do fliperama',
        'kit': [('Cannon Soldier', 1), ('Mechanicalchaser', 1), ('Patrol Robo', 1), ('Robotic Knight', 1), ('Cyber Raider', 1),
                ('Machine Conversion Factory', 1), ('Limiter Removal', 1), ('Blast Juggler', 1)],
        'trilha': [(1, 'X-Head Cannon', 1), (2, 'Y-Dragon Head', 1), (3, 'Z-Metal Tank', 1), (4, 'Reflect Bounder', 1), (5, 'XYZ-Dragon Cannon', 1),
                   (6, 'Mechanicalchaser', 1), (7, 'Slot Machine', 1), (8, 'Launcher Spider', 1), (9, 'Machine Duplication', 1), (10, 'Barrel Dragon', 1),
                   (12, 'Machine King', 1), (14, 'Spell Canceller', 1), (16, 'Perfect Machine King', 1), (18, 'Jinzo', 1),
                   (20, 'Cyber Jar', 1), (24, 'Ancient Gear Golem', 1)]},
    'insetos': {'nome': 'Insetos de Weevil', 'icone': '🐛', 'desbloqueio': 'Missão: Revanche na ilha',
        'kit': [('Basic Insect', 1), ('Killer Needle', 1), ('Hercules Beetle', 1), ('Petit Moth', 1), ('Cocoon of Evolution', 1),
                ('Insect Barrier', 1), ('Man-Eater Bug', 1), ('Leghul', 1), ('Insect Imitation', 1)],
        'trilha': [(1, 'Pinch Hopper', 1), (2, 'Howling Insect', 1), (3, 'Girochin Kuwagata', 1), (4, 'Neo Bug', 1), (5, 'Insect Knight', 1),
                   (6, 'Arsenal Bug', 1), (7, 'Ultimate Insect LV1', 1), (8, 'Ultimate Insect LV3', 1), (9, 'Insect Princess', 1),
                   (10, 'Ultimate Insect LV5', 1), (12, 'Insect Queen', 1), (14, 'Great Moth', 1), (16, 'Ultimate Insect LV7', 1),
                   (18, 'Perfectly Ultimate Great Moth', 1), (20, 'Metal Armored Bug', 1), (22, 'Howling Insect', 1)]},
    'dinossauros': {'nome': 'Fúria Jurássica', 'icone': '🦖', 'desbloqueio': 'Missão: Fúria jurássica',
        'kit': [('Two-Headed King Rex', 1), ('Uraby', 1), ('Crawling Dragon #2', 1), ('Mad Sword Beast', 1), ('Gilasaurus', 1),
                ('Kabazauls', 1), ('Wasteland', 1), ('Ultra Evolution Pill', 1)],
        'trilha': [(1, 'Hyper Hammerhead', 1), (2, 'Element Saurus', 1), (3, 'Gilasaurus', 1), (4, 'Mad Sword Beast', 1), (5, 'Guardian Grarl', 1),
                   (6, 'Hyper Hammerhead', 1), (7, 'Dark Driceratops', 1), (8, 'Element Saurus', 1), (9, 'Kabazauls', 1), (10, 'Black Tyranno', 1),
                   (12, 'Ultra Evolution Pill', 1), (14, 'Dark Driceratops', 1), (16, 'Black Tyranno', 1), (18, 'Guardian Grarl', 1),
                   (20, 'Tribe-Infecting Virus', 1), (22, 'Gilasaurus', 1)]},
    'mar': {'nome': 'Honra do Mar', 'icone': '🌊', 'desbloqueio': 'Missão: Honra do mar',
        'kit': [('Great White', 1), ('7 Colored Fish', 1), ('Giant Red Seasnake', 1), ('Spike Seadra', 1), ('The Legendary Fisherman', 1),
                ('Umi', 1), ('A Legendary Ocean', 1), ('Penguin Soldier', 1)],
        'trilha': [(1, 'Mother Grizzly', 1), (2, 'Unshaven Angler', 1), (3, 'Mermaid Knight', 1), (4, 'Kaiser Sea Horse', 1), (5, 'Abyss Soldier', 1),
                   (6, 'Sea Serpent Warrior of Darkness', 1), (7, 'Amphibious Bugroth MK-3', 1), (8, 'Mother Grizzly', 1), (9, 'Levia-Dragon - Daedalus', 1),
                   (10, 'Terrorking Salmon', 1), (12, 'Orca Mega-Fortress of Darkness', 1), (14, 'Torrential Tribute', 1), (16, 'Mobius the Frost Monarch', 1),
                   (18, 'Abyss Soldier', 1), (20, 'Ocean Dragon Lord - Neo-Daedalus', 1), (22, 'Penguin Soldier', 1)]},
    'harpias': {'nome': 'Harpias de Mai', 'icone': '🪶', 'desbloqueio': 'Missão: O desafio de Mai',
        'kit': [('Harpie Lady', 2), ('Harpie Lady Sisters', 1), ("Harpie's Pet Dragon", 1), ('Elegant Egotist', 1), ('Rising Air Current', 1),
                ('Birdface', 1), ('Amazoness Swords Woman', 1)],
        'trilha': [(1, 'Harpie Lady 1', 1), (2, 'Harpie Lady 2', 1), (3, 'Harpie Lady 3', 1), (4, 'Cyber Harpie Lady', 1), (5, "Harpies' Hunting Ground", 1),
                   (6, 'Amazoness Paladin', 1), (7, 'Sky Scout', 1), (8, 'Harpie Lady Sisters', 1), (9, 'Amazoness Fighter', 1), (10, 'Elegant Egotist', 1),
                   (12, 'Amazoness Archer', 1), (14, 'Roc from the Valley of Haze', 1), (16, 'Cyber Harpie Lady', 1), (18, 'Harpie Girl', 1),
                   (20, 'Sacred Phoenix of Nephthys', 1), (22, 'Airknight Parshath', 1)]},
    'olhosazuis': {'nome': 'Orgulho de Kaiba', 'icone': '💠', 'desbloqueio': 'Missão: O orgulho de Kaiba',
        'kit': [('Blue-Eyes White Dragon', 1), ('Lord of D.', 1), ('The Flute of Summoning Dragon', 1), ('Kaiser Glider', 1), ('La Jinn the Mystical Genie of the Lamp', 1),
                ('Ryu-Kishin Powered', 1), ('Shadow Spell', 1)],
        'trilha': [(1, 'Battle Ox', 1), (2, 'Rude Kaiser', 1), (3, 'Spear Dragon', 1), (4, 'White Dragon Ritual', 1), (5, 'Paladin of White Dragon', 1),
                   (6, 'X-Head Cannon', 1), (7, 'Y-Dragon Head', 1), (8, 'Z-Metal Tank', 1), (9, 'XYZ-Dragon Cannon', 1), (10, 'Blue-Eyes White Dragon', 1),
                   (12, 'Kaiser Glider', 1), (14, 'Negate Attack', 1), (16, 'Luster Dragon #2', 1), (18, 'Ring of Destruction', 1),
                   (20, 'Blue-Eyes White Dragon', 1), (22, 'Stamping Destruction', 1)]},
    'toons': {'nome': 'Mundo dos Toons', 'icone': '🎨', 'desbloqueio': 'Missão: O mundo de Pegasus',
        'kit': [('Toon World', 1), ('Toon Mermaid', 1), ('Toon Summoned Skull', 1), ('Manga Ryu-Ran', 1), ('Toon Alligator', 1),
                ('Toon Table of Contents', 1), ('Toon Defense', 1)],
        'trilha': [(1, 'Toon Gemini Elf', 1), (2, 'Toon Goblin Attack Force', 1), (3, 'Toon Masked Sorcerer', 1), (4, 'Toon Cannon Soldier', 1),
                   (5, 'Toon World', 1), (6, 'Blue-Eyes Toon Dragon', 1), (7, 'Toon Table of Contents', 1), (8, 'Relinquished', 1),
                   (9, 'Black Illusion Ritual', 1), (10, 'Thousand-Eyes Idol', 1), (12, 'Thousand-Eyes Restrict', 1), (14, 'Toon Mermaid', 1),
                   (16, 'Toon Gemini Elf', 1), (18, 'Magical Hats', 1), (20, 'Toon Summoned Skull', 1), (22, 'Bickuribox', 1)]},
    'agentes': {'nome': 'Agentes Celestiais', 'icone': '✨', 'desbloqueio': 'Missão: A guardiã do museu',
        'kit': [('Mudora', 1), ('Keldo', 1), ('Kelbek', 1), ('Agido', 1), ('Zolga', 1), ('Muko', 1), ('Blast Held by a Tribute', 1), ('Fairy Box', 1), ('Bait Doll', 1)],
        'trilha': [(1, 'The Agent of Creation - Venus', 1), (2, 'Mystical Shine Ball', 1), (3, 'Shining Angel', 1), (4, 'The Agent of Wisdom - Mercury', 1),
                   (5, 'Mystical Shine Ball', 1), (6, 'The Agent of Force - Mars', 1), (7, 'Hysteric Fairy', 1), (8, 'Guardian Angel Joan', 1),
                   (9, 'The Agent of Judgment - Saturn', 1), (10, 'Airknight Parshath', 1), (12, 'Asura Priest', 1), (14, 'Banisher of the Light', 1),
                   (16, 'Archlord Zerato', 1), (18, 'Shining Angel', 1), (20, 'Soul of Purity and Light', 1), (22, 'Airknight Parshath', 1)]},
    'coveiros': {'nome': 'Guardiões do Túmulo', 'icone': '⚱️', 'desbloqueio': 'Missão: O guardião de Marik',
        'kit': [("Gravekeeper's Spy", 1), ("Gravekeeper's Guard", 1), ("Gravekeeper's Curse", 1), ("Gravekeeper's Spear Soldier", 1), ('Necrovalley', 1),
                ('Royal Tribute', 1), ('Embodiment of Apophis', 1), ("Gravekeeper's Servant", 1)],
        'trilha': [(1, "Gravekeeper's Spy", 1), (2, "Gravekeeper's Assailant", 1), (3, "Gravekeeper's Watcher", 1), (4, 'Necrovalley', 1), (5, "Gravekeeper's Chief", 1),
                   (6, "Gravekeeper's Spy", 1), (7, "Gravekeeper's Cannonholder", 1), (8, "Gravekeeper's Vassal", 1), (9, "Gravekeeper's Spear Soldier", 1),
                   (10, "Gravekeeper's Assailant", 1), (12, 'Necrovalley', 1), (14, "Gravekeeper's Guard", 1), (16, "Gravekeeper's Curse", 1),
                   (18, 'Royal Tribute', 1), (20, 'Spirit Reaper', 1), (22, "Gravekeeper's Spy", 1)]},
    'ocultismo': {'nome': 'Ocultismo de Bakura', 'icone': '🕯️', 'desbloqueio': 'Missão: O lado sombrio de Bakura',
        'kit': [('Dark Necrofear', 1), ('Destiny Board', 1), ('Spirit Message "I"', 1), ('Headless Knight', 1), ('Earthbound Spirit', 1),
                ('Dark Spirit of the Silent', 1), ("The Portrait's Secret", 1), ('The Gross Ghost of Fled Dreams', 1)],
        'trilha': [(1, 'Spirit Message "N"', 1), (2, 'Spirit Message "A"', 1), (3, 'Spirit Message "L"', 1), (4, 'Ryu Kokki', 1), (5, 'Vengeful Bog Spirit', 1),
                   (6, 'Dark Jeroid', 1), (7, 'Newdoria', 1), (8, 'Dark Necrofear', 1), (9, 'Statue of the Wicked', 1), (10, 'Spirit Reaper', 1),
                   (12, 'Dark Ruler Ha Des', 1), (14, 'Vampire Lord', 1), (16, 'Zombyra the Dark', 1), (18, 'Dark Necrofear', 1),
                   (20, 'Mask of Darkness', 1), (22, 'Morphing Jar', 1)]},
}

# ---------------------------------------------------------------------------------------------
# Oponentes. nivel = dificuldade de 1 a 10 (deck + IA); rec = nível de duelista recomendado;
# min = nível mínimo para aceitar o duelo (portões da história).
def op(id, nome, nivel, tipos, cartas, teto, bio, cap, rec, min=0, extra=(), retrato=None):
    return dict(id=id, nome=nome, nivel=nivel, tipos=tipos, cartas=cartas, teto=teto, bio=bio, cap=cap, rec=rec, min=min, extra=list(extra), retrato=retrato)

HISTORIA = [
    op('lia', 'Lia', 1, ['Fada', 'Mago'], [('Dancing Elf', 2), ('Mystical Elf', 2), ('Ancient Elf', 2), ('Dian Keto the Cure Master', 1), ('Hinotama', 1),
       ('Castle Walls', 1), ('Reinforcements', 1), ('Waboku', 1)], 1300, 'Estudante que treina na praça. Adora fadas e elfos.', 1, 1),
    op('kenji', 'Kenji', 2, ['Máquina', 'Trovão'], [('Cyber Soldier of Darkworld', 2), ('Mechanical Snail', 1), ('Wattkid', 2), ('Kaminari Attack', 2),
       ('Sparks', 2), ('Hinotama', 1), ('Castle Walls', 1), ('Trap Hole', 1), ('Reinforcements', 1)], 1400, 'Viciado em fliperama. Monta decks de máquinas e raios.', 1, 2),
    op('bruto', 'Bruto', 2, ['Besta-Guerreira', 'Guerreiro'], [('Battle Ox', 2), ('Hitotsu-Me Giant', 2), ('Kojikocy', 2), ('Battle Warrior', 2),
       ('Legendary Sword', 1), ('Beast Fangs', 1), ('Ookazi', 1), ('Castle Walls', 1), ('Reinforcements', 1)], 1500, 'Grandalhão do café que acha que força resolve tudo.', 1, 3),
    op('coveiro', 'Sr. Gotô, o coveiro', 3, ['Zumbi', 'Demônio'], [('Armored Zombie', 2), ('Skull Servant', 2), ('Dragon Zombie', 2), ('The 13th Grave', 2),
       ('Yami', 1), ('Hinotama', 1), ('Castle Walls', 1), ('Trap Hole', 1), ('Reinforcements', 1), ('Call of the Haunted', 1)], 1500,
       'Cuida do cemitério à noite e duela com os mortos-vivos.', 1, 4),
    op('rex', 'Rex Raptor', 4, ['Dinossauro', 'Dragão', 'Réptil'], [('Two-Headed King Rex', 2), ('Uraby', 2), ('Crawling Dragon #2', 2), ('Mad Sword Beast', 2),
       ('Kabazauls', 2), ('Gilasaurus', 1), ('Guardian Grarl', 1), ('Wasteland', 2), ('Dragon Treasure', 1), ('Ookazi', 1), ('Stop Defense', 1),
       ('Castle Walls', 1), ('Reinforcements', 1), ('Trap Hole', 1), ('Fissure', 1)], 1700,
       'Campeão regional que confia em força bruta. Fica furioso quando perde.', 1, 6, 5),
    op('weevil', 'Weevil Underwood', 5, ['Inseto', 'Planta'], [('Basic Insect', 1), ('Killer Needle', 2), ('Hercules Beetle', 1), ('Petit Moth', 1),
       ('Cocoon of Evolution', 1), ('Larvae Moth', 1), ('Man-Eater Bug', 2), ('Leghul', 1), ('Girochin Kuwagata', 2), ('Kwagar Hercules', 1), ('Jirai Gumo', 1),
       ('Insect Barrier', 1), ('Forest', 2), ('Insect Imitation', 1), ('Red Medicine', 1), ('Trap Hole', 2), ('Castle Walls', 1), ('Reinforcements', 1),
       ('Waboku', 1), ('Sakuretsu Armor', 1)], 1700,
       'Um duelista de insetos que adora armadilhas. Dizem que jogou o Exódia de alguém no mar.', 1, 7, 6, extra=['Great Moth']),
    op('mako', 'Mako Tsunami', 6, ['Aqua', 'Peixe', 'Serpente Marinha'], [('Great White', 2), ('7 Colored Fish', 2), ('Giant Red Seasnake', 1), ('Spike Seadra', 1),
       ('The Legendary Fisherman', 2), ('Fire Kraken', 1), ('Deepsea Shark', 1), ('Kaiser Sea Horse', 2), ('Unshaven Angler', 2), ('Mother Grizzly', 2),
       ('Star Boy', 1), ('Penguin Soldier', 1), ('Levia-Dragon - Daedalus', 1), ('Umi', 2), ('A Legendary Ocean', 1), ('Fissure', 1), ('Torrential Tribute', 1),
       ('Tornado Wall', 1), ('Trap Hole', 1), ('Waboku', 1), ('Book of Moon', 1), ('Reinforcements', 1)], 1800,
       'O duelista do oceano. Honrado, joga com tudo o que vem do mar.', 2, 8),
    op('bonz', 'Bonz', 6, ['Zumbi'], [('Armored Zombie', 2), ('Dragon Zombie', 2), ('Clown Zombie', 2), ('Pumpking the King of Ghosts', 1), ('The 13th Grave', 2),
       ('Vampire Lord', 1), ('Ryu Kokki', 1), ('Spirit Reaper', 1), ('Pyramid Turtle', 2), ('Double Coston', 1), ('Master Kyonshee', 2), ('Regenerating Mummy', 1),
       ('Despair from the Dark', 1), ('Yami', 1), ('Call of the Mummy', 1), ('Book of Life', 1), ('Call of the Haunted', 1), ('Premature Burial', 1),
       ('Card of Safe Return', 1), ('Trap Hole', 2), ('Sakuretsu Armor', 1), ('Reinforcements', 1)], 1700,
       'Ladrão de cartas que só confia nos mortos-vivos.', 2, 9),
    op('mai', 'Mai Valentine', 7, ['Besta Alada', 'Fada'], [('Harpie Lady', 3), ('Harpie Lady Sisters', 2), ('Cyber Harpie Lady', 1), ('Harpie Lady 1', 1),
       ('Harpie Lady 2', 1), ('Harpie Lady 3', 1), ("Harpie's Pet Dragon", 1), ('Birdface', 2), ('Amazoness Swords Woman', 1), ('Amazoness Paladin', 1),
       ('Sky Scout', 1), ('Elegant Egotist', 2), ('Rising Air Current', 1), ("Harpies' Hunting Ground", 1), ('Follow Wind', 1), ('Mirror Wall', 1),
       ('Trap Hole', 1), ('Dust Tornado', 1), ('Book of Moon', 1), ('Mystical Space Typhoon', 1), ('Heavy Storm', 1), ('Pot of Greed', 1),
       ('Sakuretsu Armor', 2), ('Mirror Force', 1)], 1800, 'Confiante e estratégica. Suas Harpias atacam em bando.', 2, 10),
    op('keith', 'Bandit Keith', 7, ['Máquina'], [('Barrel Dragon', 1), ('Slot Machine', 1), ('Launcher Spider', 1), ('Mechanicalchaser', 2), ('Patrol Robo', 1),
       ('Robotic Knight', 2), ('Cyber Raider', 1), ('Reflect Bounder', 1), ('Jinzo', 1), ('Machine King', 1), ('Cannon Soldier', 1), ('Blast Juggler', 1),
       ('Cyber Jar', 1), ('Machine Conversion Factory', 2), ('Limiter Removal', 2), ('Megamorph', 1), ('Graceful Dice', 1), ('Skull Dice', 1),
       ('Machine Duplication', 1), ('Trap Hole', 1), ('Reinforcements', 1), ('Pot of Greed', 1), ('Heavy Storm', 1), ('Snatch Steal', 1),
       ('Ring of Destruction', 1), ('Sakuretsu Armor', 2)], 1900, 'Ex-campeão americano. Joga sujo e não pensa duas vezes antes de trapacear.', 2, 11),
    op('panik', 'PaniK', 8, ['Demônio', 'Zumbi'], [('Castle of Dark Illusions', 1), ('Reaper of the Cards', 2), ('Dark Assailant', 1), ('Summoned Skull', 2),
       ('Mask of Darkness', 1), ('Dark Jeroid', 1), ('Newdoria', 2), ('Night Assailant', 1), ('Archfiend Soldier', 2), ('Dark Ruler Ha Des', 1), ('Spirit Reaper', 1),
       ('Yami', 2), ('Dark Energy', 1), ('Sword of Dark Destruction', 1), ('Chain Destruction', 1), ('Ultimate Offering', 1), ('Mirror Force', 1),
       ('Trap Hole', 2), ('Fissure', 1), ('Sakuretsu Armor', 2), ('Heavy Storm', 1), ('Pot of Greed', 1), ('Premature Burial', 1),
       ('Call of the Haunted', 1), ('Mystical Space Typhoon', 1), ('Ring of Destruction', 1), ('Torrential Tribute', 1)], 2000,
       'O executor das trevas a serviço de Pegasus. Esconde seus monstros na escuridão.', 2, 12),
    op('joey', 'Joey Wheeler', 8, ['Guerreiro', 'Besta-Guerreira'], [('Red-Eyes Black Dragon', 2), ('Axe Raider', 2), ('Time Wizard', 1), ('Baby Dragon', 2),
       ('Swamp Battleguard', 2), ('Lava Battleguard', 2), ('Gearfried the Iron Knight', 2), ('Little-Winguard', 2), ('Garoozis', 1), ('Goblin Attack Force', 1),
       ('Jinzo', 1), ('Summoned Skull', 1), ("Black Dragon's Chick", 1), ('Red-Eyes Black Metal Dragon', 1), ('Polymerization', 2), ('Graceful Dice', 1),
       ('Skull Dice', 1), ('Salamandra', 1), ('Scapegoat', 1), ('Shield & Sword', 1), ('Metalmorph', 1), ('Magic Cylinder', 1), ('Trap Hole', 1),
       ('Reinforcements', 1), ('Pot of Greed', 1), ('Heavy Storm', 1)], 1900,
       'Seu melhor amigo também quer ser o melhor. Confia na sorte e no coração.', 2, 12, extra=['Thousand Dragon', 'Black Skull Dragon']),
    op('kaiba', 'Seto Kaiba', 9, ['Dragão', 'Besta-Guerreira', 'Demônio'], [('Blue-Eyes White Dragon', 3), ('Lord of D.', 1), ('The Flute of Summoning Dragon', 2),
       ('Kaiser Glider', 2), ('Luster Dragon', 2), ('La Jinn the Mystical Genie of the Lamp', 2), ('Battle Ox', 1), ('Ryu-Kishin Powered', 2), ('Rude Kaiser', 1),
       ('Spear Dragon', 1), ('X-Head Cannon', 1), ('Y-Dragon Head', 1), ('Z-Metal Tank', 1), ('Sangan', 1), ('Stamping Destruction', 1), ('Heavy Storm', 1),
       ('Pot of Greed', 1), ('Graceful Charity', 1), ('Premature Burial', 1), ('Snatch Steal', 1), ('Swords of Revealing Light', 1), ('Shadow Spell', 1),
       ('Negate Attack', 1), ('Ring of Destruction', 1), ('Mirror Force', 1), ('Trap Hole', 1), ('Sakuretsu Armor', 1), ('Call of the Haunted', 1)], 2000,
       'O maior rival. Três Dragões Brancos de Olhos Azuis e nenhuma piedade.', 2, 14, 14, extra=['XYZ-Dragon Cannon']),
    op('pegasus', 'Maximillion Pegasus', 10, ['Mago', 'Fada', 'Demônio'], [('Toon World', 2), ('Toon Mermaid', 2), ('Toon Summoned Skull', 1), ('Blue-Eyes Toon Dragon', 1),
       ('Manga Ryu-Ran', 1), ('Toon Alligator', 1), ('Toon Gemini Elf', 2), ('Toon Goblin Attack Force', 1), ('Toon Masked Sorcerer', 1), ('Toon Cannon Soldier', 1),
       ('Toon Table of Contents', 2), ('Toon Defense', 1), ('Relinquished', 1), ('Black Illusion Ritual', 1), ('Thousand-Eyes Idol', 1), ('Magician of Faith', 1),
       ('Sangan', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Snatch Steal', 1), ('Polymerization', 1), ('Scapegoat', 1),
       ('Magical Hats', 1), ('Mirror Force', 1), ('Ring of Destruction', 1), ('Ceasefire', 1), ('Sakuretsu Armor', 2)], 2100,
       'O criador do jogo e dono do Olho do Milênio. Parece ler cada carta da sua mão.', 2, 16, 15, extra=['Thousand-Eyes Restrict']),
]

# duelistas fora da sequência: missões, versões da ilha
EXTRAS = [
    op('yugi', 'Yugi Muto', 4, ['Guerreiro', 'Mago'], [('Dark Magician', 1), ('Celtic Guardian', 2), ('Beta The Magnet Warrior', 1), ('Alpha The Magnet Warrior', 1),
       ('Gamma The Magnet Warrior', 1), ('Gaia The Fierce Knight', 1), ('Curse of Dragon', 1), ('Kuriboh', 1), ('Big Shield Gardna', 1), ('Magician of Faith', 1),
       ('Mystical Elf', 1), ('Silver Fang', 2), ('Feral Imp', 2), ('Giant Soldier of Stone', 2), ('Summoned Skull', 1), ('Beaver Warrior', 2),
       ('Polymerization', 1), ('Swords of Revealing Light', 1), ('Spellbinding Circle', 1), ('Magical Hats', 1), ('Book of Secret Arts', 2),
       ('Mirror Force', 1), ('Trap Hole', 1), ('Waboku', 2), ('Reinforcements', 1)], 1600,
       'O neto do Vovô Muto. Gentil, mas um gênio dos jogos.', 1, 5, extra=['Gaia the Dragon Champion'], retrato='yugi'),
    op('joey_treino', 'Joey Wheeler', 3, ['Guerreiro', 'Besta-Guerreira'], [('Axe Raider', 2), ('Baby Dragon', 2), ('Time Wizard', 1), ('Swamp Battleguard', 1),
       ('Masaki the Legendary Swordsman', 2), ('Garoozis', 1), ('Battle Warrior', 2), ('Little-Winguard', 1), ('Polymerization', 1), ('Graceful Dice', 1),
       ('Skull Dice', 1), ('Legendary Sword', 2), ('Reinforcements', 2), ('Trap Hole', 1), ('Shield & Sword', 1)], 1500,
       'Ainda aprendendo, mas com muita coragem.', 1, 4, extra=['Thousand Dragon'], retrato='joey'),
    op('weevil_ilha', 'Weevil Underwood', 7, ['Inseto', 'Planta'], [('Basic Insect', 1), ('Killer Needle', 2), ('Hercules Beetle', 1), ('Petit Moth', 1),
       ('Cocoon of Evolution', 1), ('Man-Eater Bug', 2), ('Girochin Kuwagata', 2), ('Insect Queen', 1), ('Insect Knight', 2), ('Neo Bug', 2), ('Pinch Hopper', 1),
       ('Howling Insect', 2), ('Insect Barrier', 1), ('Forest', 2), ('Insect Imitation', 1), ('Trap Hole', 2), ('Sakuretsu Armor', 2), ('Book of Moon', 1),
       ('Pot of Greed', 1), ('Heavy Storm', 1), ('Mirror Force', 1)], 1900,
       'Weevil voltou mais venenoso, com o deck reforçado pela ilha.', 2, 10, extra=['Great Moth'], retrato='weevil'),
    op('rex_ilha', 'Rex Raptor', 6, ['Dinossauro', 'Dragão'], [('Two-Headed King Rex', 2), ('Uraby', 2), ('Crawling Dragon #2', 2), ('Mad Sword Beast', 2),
       ('Kabazauls', 2), ('Gilasaurus', 2), ('Guardian Grarl', 1), ('Dark Driceratops', 1), ('Hyper Hammerhead', 2), ('Element Saurus', 2), ('Black Tyranno', 1),
       ('Wasteland', 2), ('Ultra Evolution Pill', 1), ('Stamping Destruction', 1), ('Fissure', 1), ('Trap Hole', 2), ('Sakuretsu Armor', 1), ('Pot of Greed', 1),
       ('Heavy Storm', 1)], 1900, 'Rex quer revanche, e trouxe dinossauros maiores.', 2, 9, retrato='rex'),
    # --- Era 2 · Battle City: preliminares (cada um dá uma carta localizadora) ---
    op('cacador', 'Caçador Raro', 7, ['Guerreiro', 'Mago', 'Rocha'], [('Exodia the Forbidden One', 1), ('Right Arm of the Forbidden One', 1), ('Left Arm of the Forbidden One', 1),
       ('Right Leg of the Forbidden One', 1), ('Left Leg of the Forbidden One', 1), ('Sangan', 1), ('Big Shield Gardna', 2), ('Kuriboh', 1), ('Giant Soldier of Stone', 2),
       ('Morphing Jar', 1), ('Spirit Reaper', 1), ('Mystical Elf', 2), ('Magician of Faith', 1), ('Swords of Revealing Light', 1), ('Pot of Greed', 1), ('Graceful Charity', 1),
       ('Card Destruction', 1), ('Upstart Goblin', 1), ('Scapegoat', 1), ('Spellbinding Circle', 1), ('Waboku', 2), ('Negate Attack', 1), ('Mirror Wall', 1), ('Gravekeeper\'s Servant', 1),
       ('Dian Keto the Cure Master', 1), ('Reinforcements', 1)], 1900,
       'Um dos Caçadores Raros de Marik. Joga na defesa enquanto junta as cinco peças de Exódia.', 2, 16, 15, retrato='cacador'),
    op('esparoba', 'Espa Roba', 7, ['Máquina', 'Trovão'], [('Jinzo', 1), ('Jinzo #7', 2), ('Cyber Jar', 1), ('Robotic Knight', 2), ('Mechanicalchaser', 2),
       ('Cyber Raider', 1), ('Reflect Bounder', 1), ('Spell Canceller', 1), ('Patrol Robo', 1), ('Blast Juggler', 1), ('Launcher Spider', 1), ('Slot Machine', 1),
       ('Machine Conversion Factory', 1), ('Limiter Removal', 1), ('Megamorph', 1), ('Pot of Greed', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1),
       ('Nobleman of Crossout', 1), ('Trap Hole', 2), ('Sakuretsu Armor', 2), ('Torrential Tribute', 1), ('Magic Cylinder', 1), ('Reinforcements', 1)], 2000,
       'Diz ter poderes psíquicos e ler a sua mão. Na verdade, tem irmãos espiando com binóculos.', 2, 17, 15, retrato='esparoba'),
    op('arkana', 'Arkana', 8, ['Mago', 'Demônio'], [('Dark Magician', 3), ('Dark Magician Girl', 1), ('Skilled Dark Magician', 2), ('Magician of Faith', 1),
       ('Apprentice Magician', 2), ('Old Vindictive Magician', 1), ('Breaker the Magical Warrior', 1), ('Chaos Command Magician', 1), ('Mystical Elf', 1), ('Sangan', 1),
       ('Magical Hats', 1), ('Thousand Knives', 1), ('Dark Magic Attack', 1), ("Sage's Stone", 1), ('Mage Power', 1), ('Pot of Greed', 1), ('Graceful Charity', 1),
       ('Heavy Storm', 1), ('Premature Burial', 1), ('Mirror Force', 1), ('Spellbinding Circle', 1), ('Magic Cylinder', 1), ('Trap Hole', 1), ('Sakuretsu Armor', 2)], 2100,
       'O mágico Pandora. Três Magos Negros e muito teatro. Odeia que alguém use o Mago Negro melhor que ele.', 2, 18, 16, extra=['Dark Paladin'], retrato='arkana'),
    op('strings', 'Strings', 8, ['Aqua', 'Réptil'], [('Revival Jam', 3), ('Jam Breeding Machine', 1), ('Jam Defender', 1), ('Humanoid Slime', 2), ('Worm Drake', 2),
       ('Reversal Quiz', 1), ('Card of Safe Return', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Card Destruction', 1), ('Mystic Tomato', 1), ('Morphing Jar', 1),
       ('Mother Grizzly', 2), ('Spirit Reaper', 1), ('Umi', 1), ('A Legendary Ocean', 1), ('Ookazi', 2), ('Call of the Haunted', 1), ('Premature Burial', 1),
       ('Torrential Tribute', 1), ('Ring of Destruction', 1), ('Sakuretsu Armor', 2), ('Trap Hole', 1), ('Heavy Storm', 1)], 2000,
       'Uma marionete de Marik. Não fala, só repete as palavras do mestre. A Gelatina Ressuscitada sempre volta.', 2, 18, 16, extra=['Humanoid Worm Drake'], retrato='strings'),
    op('lumis', 'Lumis e Umbra', 8, ['Demônio', 'Mago'], [('Grand Tiki Elder', 2), ('Melchid the Four-Face Beast', 2), ('Masked Sorcerer', 1), ('Mask of Darkness', 1),
       ('The Masked Beast', 1), ('Curse of the Masked Beast', 1), ('Mask of Restrict', 1), ('Mask of the Accursed', 1), ('Mask of Dispel', 1), ('Mask of Weakness', 2),
       ('Mask of Brutality', 1), ('Dark Ruler Ha Des', 1), ('Newdoria', 2), ('Dark Jeroid', 1), ('Spirit Reaper', 1), ('Sangan', 1), ('Pot of Greed', 1), ('Heavy Storm', 1),
       ('Snatch Steal', 1), ('Mirror Force', 1), ('Sakuretsu Armor', 2), ('Bottomless Trap Hole', 1), ('Trap Hole', 1), ('Call of the Haunted', 1)], 2100,
       'Os mascarados que duelam no topo dos prédios. Diz a lenda que quem perde tem que usar a máscara para sempre.', 2, 19, 17, retrato='lumis'),
    op('mai_bc', 'Mai Valentine', 8, ['Besta Alada', 'Guerreiro'], [('Harpie Lady', 3), ('Harpie Lady Sisters', 2), ('Cyber Harpie Lady', 1), ('Harpie Lady 1', 1),
       ('Harpie Lady 2', 1), ('Harpie Lady 3', 1), ("Harpie's Pet Dragon", 1), ('Harpie Girl', 1), ('Amazoness Swords Woman', 1), ('Amazoness Paladin', 1),
       ('Amazoness Fighter', 1), ('Sky Scout', 1), ('Elegant Egotist', 2), ("Harpies' Hunting Ground", 1), ('Rising Air Current', 1), ('Pot of Greed', 1),
       ('Graceful Charity', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Snatch Steal', 1), ('Mirror Force', 1), ('Sakuretsu Armor', 2),
       ('Ring of Destruction', 1), ('Dust Tornado', 1)], 2100, 'Mai voltou mais forte e mais orgulhosa. Quer provar que não precisa de ninguém.', 2, 18, 16, retrato='mai'),
    op('ghoul', 'Ghoul', 6, ['Zumbi', 'Demônio'], [('Pyramid Turtle', 2), ('Vampire Lord', 1), ('Ryu Kokki', 1), ('Spirit Reaper', 1), ('Master Kyonshee', 2),
       ('Double Coston', 1), ('Despair from the Dark', 1), ('Call of the Mummy', 1), ('Book of Life', 1), ('Call of the Haunted', 1), ('Premature Burial', 1),
       ('Trap Hole', 2), ('Sakuretsu Armor', 2), ('Yami', 1), ('Reinforcements', 1), ('Pot of Greed', 1), ('Heavy Storm', 1), ('Nobleman of Crossout', 1),
       ('Card of Safe Return', 1), ('Mystical Space Typhoon', 1), ('Torrential Tribute', 1), ('Ultimate Offering', 1), ('Waboku', 1), ('Book of Moon', 1)], 1900,
       'Um capanga encapuzado de Marik. Caça duelistas fracos para roubar as cartas deles.', 2, 15, 14, retrato='ghoul'),
    # --- Battle City: finais no dirigível ---
    op('bakura', 'Bakura', 9, ['Demônio', 'Zumbi'], [('Dark Necrofear', 2), ('Destiny Board', 1), ('Spirit Message "I"', 1), ('Spirit Message "N"', 1),
       ('Spirit Message "A"', 1), ('Spirit Message "L"', 1), ('Headless Knight', 1), ('Earthbound Spirit', 1), ('Dark Spirit of the Silent', 1), ("The Portrait's Secret", 1),
       ('The Gross Ghost of Fled Dreams', 1), ('Ryu Kokki', 1), ('Vampire Lord', 1), ('Dark Ruler Ha Des', 1), ('Spirit Reaper', 1), ('Sangan', 1), ('Morphing Jar', 1),
       ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Snatch Steal', 1), ('Premature Burial', 1), ('Mirror Force', 1), ('Ring of Destruction', 1),
       ('Call of the Haunted', 1), ('Torrential Tribute', 1), ('Sakuretsu Armor', 1), ('Waboku', 1)], 2100,
       'O espírito do Anel do Milênio tomou o corpo de Bakura. Joga com fantasmas e com a Prancha do Destino.', 2, 20, 18, retrato='bakura'),
    op('odion', 'Odion', 9, ['Rocha', 'Guerreiro', 'Réptil'], [('Embodiment of Apophis', 2), ("Gravekeeper's Spy", 2), ("Gravekeeper's Guard", 1), ("Gravekeeper's Spear Soldier", 2),
       ("Gravekeeper's Curse", 1), ("Gravekeeper's Chief", 1), ("Gravekeeper's Assailant", 1), ('Necrovalley', 2), ('Royal Tribute', 1), ('Mirror Force', 1),
       ('Magic Cylinder', 1), ('Torrential Tribute', 1), ('Ring of Destruction', 1), ('Bottomless Trap Hole', 1), ('Sakuretsu Armor', 2), ('Negate Attack', 1),
       ('Spirit of the Pharaoh', 1), ('Call of the Haunted', 1), ('Pot of Greed', 1), ('Heavy Storm', 1), ('Mystical Space Typhoon', 1), ('Dust Tornado', 1),
       ('Trap Hole', 1), ('Nobleman of Crossout', 1)], 2100, 'O irmão adotivo de Marik. Leal até o fim, defende Marik com uma muralha de armadilhas.', 2, 21, 19, retrato='odion'),
    op('ishizu', 'Ishizu Ishtar', 9, ['Fada'], [('Mudora', 1), ('Keldo', 2), ('Kelbek', 2), ('Agido', 2), ('Zolga', 1), ('Muko', 1), ('The Agent of Creation - Venus', 1),
       ('Mystical Shine Ball', 2), ('The Agent of Judgment - Saturn', 1), ('Airknight Parshath', 1), ('Asura Priest', 1), ('Shining Angel', 2), ('Blast Held by a Tribute', 1),
       ('Fairy Box', 1), ('Bait Doll', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Snatch Steal', 1), ('Mirror Force', 1),
       ('Ring of Destruction', 1), ('Torrential Tribute', 1), ('Call of the Haunted', 1), ('Sakuretsu Armor', 1)], 2200,
       'A guardiã do Colar do Milênio. Diz já ter visto como este duelo termina.', 2, 22, 20, retrato='ishizu'),
    op('kaiba_bc', 'Seto Kaiba', 10, ['Dragão', 'Máquina'], [('Blue-Eyes White Dragon', 3), ('Lord of D.', 1), ('The Flute of Summoning Dragon', 1), ('Kaiser Glider', 2),
       ('Luster Dragon #2', 1), ('Luster Dragon', 2), ('Twin-Headed Behemoth', 1), ('X-Head Cannon', 1), ('Y-Dragon Head', 1), ('Z-Metal Tank', 1), ('Cyber Jar', 1), ('Sangan', 1),
       ('Spear Dragon', 1), ('Breaker the Magical Warrior', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1), ('Snatch Steal', 1), ('Premature Burial', 1),
       ('Swords of Revealing Light', 1), ('Stamping Destruction', 1), ('Mirror Force', 1), ('Ring of Destruction', 1), ('Torrential Tribute', 1), ('Call of the Haunted', 1),
       ('Negate Attack', 1), ('Sakuretsu Armor', 1)], 2300, 'O organizador do Battle City. Quer as cartas dos Deuses Egípcios e o título de volta.', 2, 23, 21,
       extra=['XYZ-Dragon Cannon'], retrato='kaiba'),
    op('marik', 'Marik', 10, ['Demônio', 'Aqua', 'Rocha'], [('Lava Golem', 1), ('Revival Jam', 2), ('Jam Breeding Machine', 1), ('Drillago', 1), ('Lekunga', 1),
       ('Bowganian', 1), ('Granadora', 1), ('Helpoemer', 1), ('Embodiment of Apophis', 1), ('Dark Ruler Ha Des', 1), ('Vampire Lord', 1), ('Spirit Reaper', 1),
       ('Dark Necrofear', 1), ('Sangan', 1), ('Breaker the Magical Warrior', 1), ('Nightmare Wheel', 1), ('Pot of Greed', 1), ('Graceful Charity', 1), ('Heavy Storm', 1),
       ('Snatch Steal', 1), ('Premature Burial', 1), ('Nobleman of Crossout', 1), ('Mirror Force', 1), ('Ring of Destruction', 1), ('Torrential Tribute', 1),
       ('Call of the Haunted', 1), ('Magic Cylinder', 1), ('Sakuretsu Armor', 2)], 2400,
       'O líder dos Caçadores Raros, dono do Cetro do Milênio. Seu lado sombrio quer o poder do Faraó.', 2, 24, 22, retrato='yami'),
    op('ladrao', 'Ladrão de cartas', 3, ['Demônio', 'Guerreiro'], [('Dark Assailant', 2), ('Dark Bat', 2), ('Trap Hole', 2), ('Hinotama', 1),
       ('Reinforcements', 1), ('Waboku', 1), ('Castle Walls', 1)], 1500, 'Um ladrãozinho que rouba cartas raras dos duelistas da praça.', 1, 4, retrato='ladrao'),
]

# duelistas genéricos (cidade e ilha). Escolhidos em tempo de jogo pelo nível do jogador.
TEMAS_GEN = [
    ('Guerreiros', ['Guerreiro', 'Besta-Guerreira']), ('Feras', ['Besta', 'Besta Alada']), ('Trevas', ['Demônio', 'Zumbi']),
    ('Máquinas', ['Máquina', 'Trovão']), ('Oceano', ['Aqua', 'Peixe', 'Serpente Marinha']), ('Magia', ['Mago', 'Fada']),
    ('Répteis', ['Dinossauro', 'Réptil', 'Dragão']), ('Natureza', ['Inseto', 'Planta']), ('Fogo', ['Piro', 'Rocha']),
]
GENERICOS = []
for t in range(1, 11):
    for k, (tema, tipos) in enumerate(TEMAS_GEN):
        if (t + k) % 3:  # nem todo tema em todo nível
            continue
        base = [('Trap Hole', 1), ('Reinforcements', 1), ('Waboku', 1), ('Sparks', 1), ('Dian Keto the Cure Master', 1), ('Castle Walls', 1)] if t <= 4 \
            else [('Trap Hole', 2), ('Sakuretsu Armor', 1), ('Reinforcements', 1), ('Waboku', 1), ('Dust Tornado', 1)]
        GENERICOS.append(op(f'gen{t}_{k}', f'Duelista ({tema})', t, tipos, base, 1100 + 120 * t, f'Duelista de deck {tema.lower()}.', 0, t + 1))

# cartas de suporte que entram conforme a dificuldade do oponente
STAPLES = [(2, [('Mystical Space Typhoon', 1), ('Sakuretsu Armor', 1)]),
           (4, [('Pot of Greed', 1), ('Heavy Storm', 1), ('Book of Moon', 1), ('Nobleman of Crossout', 1)]),
           (6, [('Graceful Charity', 1), ('Mirror Force', 1), ('Torrential Tribute', 1), ('Snatch Steal', 1), ('Scapegoat', 1), ('Sangan', 1)]),
           (8, [('Ring of Destruction', 1), ('Call of the Haunted', 1), ('Premature Burial', 1), ('Breaker the Magical Warrior', 1), ('Exiled Force', 1)])]
NIVEL_IA = {1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6}
# nível mínimo de duelista e vantagem de chefe (LP, cartas na mão) dos duelos decisivos da história
MIN = {'rex': 6, 'weevil': 8, 'keith': 12, 'panik': 13, 'kaiba': 17, 'pegasus': 19, 'cacador': 19, 'esparoba': 19, 'arkana': 20, 'strings': 20, 'lumis': 21, 'mai_bc': 20, 'ghoul': 18,
       'bakura': 24, 'odion': 25, 'ishizu': 26, 'kaiba_bc': 28, 'marik': 30}
CHEFE = {'weevil': (8000, 6), 'kaiba': (9000, 6), 'pegasus': (10000, 6), 'bakura': (9000, 6), 'odion': (9000, 6), 'ishizu': (9000, 6), 'kaiba_bc': (10000, 6), 'marik': (12000, 6)}
RAR_PESO = {'common': 10, 'short print': 7, 'rare': 4, 'super': 2, 'ultra': 1, 'secret': 0.7, 'prismatic secret': 0.7, 'ultimate': 0.5}

def peso(c):
    r = (c.get('raridade') or 'common').lower()
    return next((v for k, v in RAR_PESO.items() if r.startswith(k)), 3)

def eh_extra(c):
    return any(s in c['subtipos'] for s in ('Fusão',))

def montar(o):
    rnd = random.Random(o['id'])
    n = o['nivel']
    main, cont = [], {}
    def add(c, q=1):
        for _ in range(q):
            if cont.get(c['id'], 0) < c['limite'] and len(main) < 40:
                cont[c['id']] = cont.get(c['id'], 0) + 1; main.append(c['id'])
    ignoradas = []
    for nome, q in o['cartas']:
        c = by_name.get(nome)
        if not c or c['limite'] == 0:
            ignoradas.append(nome); continue
        if eh_extra(c):
            avisos.append(f"{o['id']}: {nome} é de Fusão, vai para o extra"); o['extra'].append(nome); continue
        add(c, min(q, c['limite']))
    completo = sum(q for _, q in o['cartas']) >= 30  # deck montado à mão: não recebe suporte automático
    for nv, lista in STAPLES:
        if n >= nv and not completo:
            for nome, q in lista: add(carta(nome), q)
    tema = [c for c in legais if c['tipo'] == 'Monstro' and c.get('raca') in o['tipos'] and not eh_extra(c)
            and 'Ritual' not in c['subtipos'] and (c['nivel'] or 0) <= 6 and (n >= 6 or c['era'] in ('1-classico', '2-reino-duelistas'))]
    fortes = [c for c in tema if (c['nivel'] or 0) <= 4 and 0 < c['atk'] <= o['teto']]
    medios = [c for c in tema if 5 <= (c['nivel'] or 0) <= 6 and c['atk'] <= o['teto'] + 900]
    rnd.shuffle(fortes); rnd.shuffle(medios)
    fortes.sort(key=lambda c: -c['atk'])
    for c in medios[:2 + n // 3]: add(c, 1)
    i = 0
    while len(main) < 40 and fortes and i < 400:
        add(fortes[i % len(fortes)], 1 if n <= 2 else 2); i += 1
    if len(main) < 40:  # tema pequeno: completa com monstros normais fortes da era clássica
        resto = sorted([c for c in legais if c['tipo'] == 'Monstro' and (c['nivel'] or 0) <= 4 and 'Normal' in c['subtipos'] and c['atk'] <= o['teto']], key=lambda c: -c['atk'])
        for c in resto:
            add(c, 2)
            if len(main) >= 40: break
    extra = []
    for nome in o['extra']:
        c = carta(nome)
        if c['limite'] > 0: extra.append(c['id'])
    drops = {}
    for cid in main: drops[cid] = drops.get(cid, 0) + peso(por_id[cid])
    era_max = '2-reino-duelistas' if o['cap'] <= 1 else '3-memoria'
    for c in legais:
        if c['era'] <= era_max and (c.get('raca') in o['tipos'] or (c['tipo'] != 'Monstro' and rnd.random() < 0.05)):
            drops[c['id']] = drops.get(c['id'], 0) + peso(c) * 0.3
    if ignoradas: avisos.append(f"{o['id']}: fora do pool/proibidas: {ignoradas}")
    assert len(main) == 40, (o['id'], len(main))
    return {'id': o['id'], 'nome': o['nome'], 'nivel': n, 'ia': NIVEL_IA[n], 'bio': o['bio'], 'cap': o['cap'], 'rec': max(o['rec'], MIN.get(o['id'], 0) + 1), 'min': max(o['min'], MIN.get(o['id'], 0)),
            'lp': CHEFE.get(o['id'], (8000, 5))[0], 'mao': CHEFE.get(o['id'], (8000, 5))[1],
            'retrato': o['retrato'] or o['id'], 'deck': {'main': main, 'extra': extra}, 'drops': [[k, round(v, 2)] for k, v in drops.items()]}

# Deck estrutural simples de cada deck especial: kit + monstros comuns do tema + suporte básico
BASE_ESTR = [('Mystical Space Typhoon', 1), ('Dust Tornado', 1), ('Trap Hole', 2), ('Waboku', 1), ('Reinforcements', 1), ('Fissure', 1), ('Book of Moon', 1), ('Sakuretsu Armor', 1), ('Swords of Revealing Light', 1)]
RACAS_ESTR = {'magos': ['Mago'], 'joey': ['Guerreiro', 'Dragão'], 'zumbis': ['Zumbi'], 'maquinas': ['Máquina'], 'insetos': ['Inseto'], 'dinossauros': ['Dinossauro'], 'mar': ['Aqua', 'Peixe', 'Serpente Marinha'],
    'harpias': ['Besta Alada', 'Guerreiro'], 'olhosazuis': ['Dragão', 'Máquina'], 'toons': ['Mago', 'Demônio'], 'agentes': ['Fada'], 'coveiros': ['Mago', 'Zumbi'], 'ocultismo': ['Demônio', 'Zumbi']}
def estrutura(k, a):
    main, extra, cont = [], [], {}
    def add(c, q):
        for _ in range(q):
            if cont.get(c['id'], 0) >= c['limite']: return
            if eh_extra(c): extra.append(c['id'])
            elif len(main) < 40: main.append(c['id'])
            else: return
            cont[c['id']] = cont.get(c['id'], 0) + 1
    for nome, q in a['kit']: add(carta(nome), q)
    for nome, q in BASE_ESTR: add(carta(nome), q)
    cs = [c for c in legais if c['tipo'] == 'Monstro' and c.get('raca') in RACAS_ESTR[k] and not eh_extra(c) and 'Ritual' not in c['subtipos'] and 0 < (c['nivel'] or 0) <= 4
          and (c.get('raridade') or 'common').startswith(('common', 'short', 'rare')) and 1100 <= max(c['atk'], c['def']) and c['atk'] <= 1700]
    cs.sort(key=lambda c: (-c['atk'], c['nome']))
    i = 0
    while len(main) < 40 and cs and i < 300: add(cs[i % len(cs)], 2); i += 1
    if len(main) < 40:
        for c in sorted([c for c in legais if c['tipo'] == 'Monstro' and 'Normal' in c['subtipos'] and (c['nivel'] or 0) <= 4 and c['atk'] <= 1600], key=lambda c: -c['atk']): add(c, 2)
    assert len(main) == 40, (k, len(main))
    return {'main': main, 'extra': extra}

# ---------------------------------------------------------------------------------------------
# Academia Meridiano (história original): alunos, professores e o Relojoeiro. Cada um tem também uma
# versão "veterano" (deck e IA mais fortes), usada quando o jogador chega com nível bem acima do recomendado.
def ac(id, nome, nivel, tipos, cartas, teto, bio, rec, extra=(), retrato=None, chefe=(8000, 5)):
    o = op('ac_' + id, nome, nivel, tipos, cartas, teto, bio, 1, rec, extra=extra, retrato=retrato or id); o['chefe'] = chefe; return o

ACADEMIA = [
    ac('exame', 'Profª Íris', 1, ['Máquina', 'Guerreiro'], [('Mechanicalchaser', 1), ('Steel Ogre Grotto #1', 1), ('Giant Soldier of Stone', 1), ('Hinotama', 1), ('Castle Walls', 1),
       ('Reinforcements', 1), ('Waboku', 1), ('Dian Keto the Cure Master', 1)], 1000, 'Professora da casa Ferrugem. Na prova de admissão ela usa um deck simples, de propósito.', 1, retrato='iris', chefe=(5000, 5)),
    ac('teo', 'Téo Marins', 2, ['Besta', 'Besta-Guerreira'], [('Silver Fang', 2), ('Giant Rat', 1), ('Nimble Momonga', 2), ('Battle Ox', 1), ('Dark Zebra', 1), ('Time Wizard', 1),
       ('Graceful Dice', 1), ('Skull Dice', 1), ('Beast Fangs', 1), ('Reinforcements', 1), ('Trap Hole', 1)], 1400, 'Seu colega de quarto. Aposta tudo na sorte e no café da manhã.', 2),
    ac('livia', 'Lívia Prado', 3, ['Mago'], [('Royal Magical Library', 1), ('Magician of Faith', 1), ('Apprentice Magician', 2), ('Old Vindictive Magician', 1), ('Dark Elf', 1),
       ('Skilled White Magician', 1), ('Magical Merchant', 1), ('Book of Secret Arts', 1), ('Book of Moon', 1), ('Swords of Revealing Light', 1), ('Magic Jammer', 1), ('Trap Hole', 1)],
       1600, 'Da casa Bruma. Leu o regulamento inteiro da biblioteca, inclusive as notas de rodapé.', 3),
    ac('caco', 'Caco Lobo', 3, ['Piro', 'Planta', 'Guerreiro'], [('Hungry Burger', 1), ('Hamburger Recipe', 1), ('The Thing in the Crater', 1), ('Little Chimera', 1), ('Spirit of Flames', 1),
       ('Flame Champion', 1), ('Hinotama', 1), ('Ookazi', 1), ('Red Medicine', 1), ('Trap Hole', 1), ('Reinforcements', 1)], 1500, 'Cozinheiro da casa Ferrugem. Diz que deck e panela se resolvem em fogo baixo.', 3),
    ac('simao', 'Zelador Simão', 4, ['Zumbi', 'Rocha'], [('Pyramid Turtle', 2), ('Master Kyonshee', 1), ('Armored Zombie', 1), ('Giant Soldier of Stone', 1), ('Medusa Worm', 1), ('Guardian Sphinx', 1),
       ('Regenerating Mummy', 1), ('Call of the Mummy', 1), ('Book of Life', 1), ('Trap Hole', 1), ('Dust Tornado', 1), ('Reinforcements', 1)], 1500,
       'Cuida das chaves, das caldeiras e dos segredos da Academia há trinta anos.', 5),
    ac('bento', 'Bento Salles', 5, ['Guerreiro'], [('Marauding Captain', 2), ('Command Knight', 1), ('Mystic Swordsman LV2', 1), ('Freed the Matchless General', 1), ('Gearfried the Iron Knight', 1),
       ('Reinforcement of the Army', 1), ('The Warrior Returning Alive', 1), ('Trap Hole', 1), ('Reinforcements', 1), ('Waboku', 1)], 1600, 'Metade dos gêmeos da Bruma. Ataca primeiro e pergunta para a irmã depois.', 7),
    ac('bia', 'Bia Salles', 5, ['Fada'], [('Shining Angel', 2), ('Hysteric Fairy', 1), ('Airknight Parshath', 1), ('White Magician Pikeru', 1), ('Asura Priest', 1), ('Emissary of the Afterlife', 1),
       ('Horn of the Unicorn', 1), ('Waboku', 1), ('Draining Shield', 1), ('Trap Hole', 1), ('Sakuretsu Armor', 1)], 1600, 'A outra metade dos gêmeos. Conta os pontos de vida de cabeça, os seus e os dela.', 8),
    ac('otto', 'Otto Krane', 6, ['Rocha', 'Máquina'], [('Stealth Bird', 2), ('Des Koala', 1), ('Medusa Worm', 2), ('Guardian Sphinx', 2), ('Morphing Jar', 1), ('Giant Soldier of Stone', 2), ('Gravity Bind', 1),
       ('Level Limit - Area B', 1), ('Wave-Motion Cannon', 1), ('Secret Barrel', 1), ('Just Desserts', 1), ('Ojama Trio', 1), ('Swords of Revealing Light', 1), ('Dust Tornado', 1)], 1600,
       'Monitor da casa Zênite. Conhece todas as regras e usa cada uma contra você.', 9),
    ac('nara', 'Nara Quill', 7, ['Dragão'], [('Armed Dragon LV3', 2), ('Armed Dragon LV5', 2), ('Armed Dragon LV7', 1), ('Masked Dragon', 3), ('Luster Dragon', 2), ('Spear Dragon', 1), ('Cave Dragon', 1),
       ('Horus the Black Flame Dragon LV6', 1), ('Level Up!', 1), ('Stamping Destruction', 1), ('Kaiser Glider', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1800,
       'A primeira da casa Zênite. Nunca perdeu um duelo oficial, até você chegar.', 11),
    ac('sombra', 'A Sombra do Jardim', 6, ['Demônio', 'Mago'], [('D.D. Crazy Beast', 1), ('D.D. Trainer', 1), ('Kycoo the Ghost Destroyer', 1), ('Dark Mimic LV1', 1), ('Mad Dog of Darkness', 1), ('Soul Release', 1),
       ('Time Seal', 1), ('Different Dimension Gate', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1700, 'Alguém que só aparece entre um minuto e outro.', 10, retrato='elias'),
    ac('elias', 'Elias Norte, o Relojoeiro', 8, ['Demônio', 'Mago', 'Guerreiro'], [('D.D. Survivor', 2), ('D.D. Scout Plane', 2), ('D.D. Assailant', 1), ('Kycoo the Ghost Destroyer', 1), ('Banisher of the Light', 1),
       ('Bazoo the Soul-Eater', 1), ('Strike Ninja', 1), ('Chaos Sorcerer', 1), ('Asura Priest', 1), ('Soul Release', 1), ('Dimension Distortion', 1), ('Return from the Different Dimension', 1), ('Time Seal', 2),
       ('Different Dimension Gate', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1900, 'Aluno de trinta anos atrás. Parou o relógio da torre para não perder um único dia.', 12, chefe=(9000, 6)),
    ac('iris', 'Profª Íris Valença', 8, ['Máquina'], [('X-Head Cannon', 1), ('Y-Dragon Head', 1), ('Z-Metal Tank', 1), ('Mechanicalchaser', 2), ('Heavy Mech Support Platform', 1), ('Blowback Dragon', 1),
       ('The Trojan Horse', 1), ('Limiter Removal', 1), ('Dekoichi the Battlechanted Locomotive', 2), ('Reflect Bounder', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1900,
       'Sem o deck de prova, a tutora da Ferrugem é outra pessoa.', 14, chefe=(9000, 5)),
    ac('horacio', 'Diretor Horácio Brandt', 9, ['Mago', 'Fada', 'Guerreiro'], [('Skilled Dark Magician', 2), ('Dark Magician of Chaos', 1), ('Magician of Faith', 1), ('Royal Magical Library', 1), ('Airknight Parshath', 1),
       ('Tsukuyomi', 1), ('Gemini Elf', 1), ('Magical Marionette', 1), ('Metamorphosis', 1), ('Spell Absorption', 1), ('Dust Tornado', 1), ('Magic Jammer', 1)], 1900,
       'Diretor da Academia Meridiano. Era o melhor amigo do Relojoeiro.', 16, extra=['Thousand-Eyes Restrict', 'Dark Paladin'], chefe=(10000, 6)),
]
# Visitantes do intercâmbio (artes enviadas pelo dono do jogo; decks com as cartas que existem até 2005)
ACADEMIA += [
    ac('syrus', 'Syrus Truesdale', 3, ['Máquina'], [('Mechanicalchaser', 1), ('Cyber Raider', 1), ('Giga-Tech Wolf', 1), ('Dekoichi the Battlechanted Locomotive', 1), ('Heavy Mech Support Platform', 1),
       ('7 Completed', 1), ('Limiter Removal', 1), ('Trap Hole', 1), ('Reinforcements', 1), ('Waboku', 1)], 1500, 'Visitante. Joga com máquinas e duvida de si mesmo, quase sempre sem motivo.', 4),
    ac('bastion', 'Bastion Misawa', 6, ['Rocha', 'Trovão'], [('Alpha The Magnet Warrior', 1), ('Beta The Magnet Warrior', 1), ('Gamma The Magnet Warrior', 1), ('Valkyrion the Magna Warrior', 1), ('Giant Soldier of Stone', 2),
       ('Guardian Sphinx', 1), ('Medusa Worm', 1), ('Sakuretsu Armor', 1), ('Trap Hole', 1), ('Dust Tornado', 1), ('Book of Moon', 1)], 1700, 'Visitante. Calcula o duelo inteiro antes de comprar a primeira carta.', 8),
    ac('alexis', 'Alexis Rhodes', 6, ['Guerreiro', 'Fada'], [('Command Knight', 2), ('Warrior Lady of the Wasteland', 2), ('Amazoness Swords Woman', 1), ('Amazoness Paladin', 1), ('D.D. Warrior Lady', 1),
       ('Shining Angel', 1), ('Reinforcement of the Army', 1), ('Fusion Sword Murasame Blade', 1), ('Trap Hole', 1), ('Sakuretsu Armor', 1), ('Dust Tornado', 1)], 1700, 'Visitante. Observa em silêncio, e quando fala, acerta.', 9),
    ac('chazz', 'Chazz Princeton', 7, ['Dragão', 'Máquina', 'Besta'], [('Armed Dragon LV3', 2), ('Armed Dragon LV5', 2), ('Armed Dragon LV7', 1), ('Ojama Yellow', 1), ('Ojama Green', 1), ('Ojama Black', 1),
       ('Ojama Delta Hurricane!!', 1), ('Polymerization', 1), ('X-Head Cannon', 1), ('Masked Dragon', 2), ('Level Up!', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1800,
       'Visitante. Exige respeito, dragões e uma cadeira melhor.', 11, extra=['Ojama King']),
    ac('jaden', 'Jaden Yuki', 7, ['Guerreiro'], [('Elemental HERO Avian', 2), ('Elemental HERO Burstinatrix', 2), ('Elemental HERO Clayman', 2), ('Elemental HERO Sparkman', 3), ('Polymerization', 3), ('Reinforcement of the Army', 1),
       ('Kuriboh', 1), ('The Warrior Returning Alive', 1), ('Marauding Captain', 1), ('Mage Power', 1), ('Trap Hole', 1), ('Dust Tornado', 1)], 1800,
       'Visitante. Dorme na aula, come por três e só fica sério quando está se divertindo.', 11, extra=['Elemental HERO Flame Wingman', 'Elemental HERO Flame Wingman', 'Elemental HERO Thunder Giant', 'Elemental HERO Thunder Giant']),
]
# A Penumbra: ecos dos duelistas, feitos dos treze minutos roubados. Mesmo estilo de deck do dono, com apoio mais forte.
def eco(k, nome, nivel, rec, bio, chefe, troca=()):
    b = next(o for o in ACADEMIA if o['id'] == 'ac_' + k); fora = {t[0] for t in troca}
    return ac('eco_' + k, nome, nivel, b['tipos'], [c for c in b['cartas'] if c[0] not in fora] + [('Skill Drain', 1), ('Dust Tornado', 1)][1:], b['teto'], bio, rec, extra=b['extra'], retrato='eco_' + k, chefe=chefe)
ACADEMIA += [
    eco('nara', 'Eco de Nara', 8, 15, 'A Nara que nunca perdeu. Ficou presa num minuto em que ainda era verdade.', (9000, 5)),
    eco('chazz', 'Eco de Chazz', 8, 16, 'Só orgulho, sem o resto. O resto faz falta.', (9000, 5)),
    eco('alexis', 'Eco de Alexis', 9, 17, 'O silêncio dela, sem a gentileza que existe por trás.', (9000, 6)),
    eco('jaden', 'Eco de Jaden', 9, 18, 'Um duelista que esqueceu por que gostava de duelar.', (10000, 6)),
]
def montar_ac(o):
    base = montar(o); base['lp'], base['mao'] = o['chefe']; base['saga'] = 'academia'
    if o['id'] == 'ac_exame': base['ia'] = 1  # primeiro duelo do jogo para quem começa pela Academia
    v = dict(o, nivel=min(10, o['nivel'] + 3), teto=max(o['teto'] + 300, 1900), cap=2, extra=[n for n in o['extra']]); m = montar(v)
    base['vet'] = {'nivel': m['nivel'], 'ia': max(4, m['ia']), 'lp': o['chefe'][0] + (1000 if o['nivel'] >= 5 else 0), 'mao': o['chefe'][1], 'deck': m['deck']}
    return base

out = {'starters': {}, 'arquetipos': {}, 'oponentes': [], 'extras': [], 'genericos': []}
for k, s in STARTERS.items():
    main = ids(s['main'])
    assert len(main) == 40, (k, len(main))
    out['starters'][k] = {'nome': s['nome'], 'tema': s['tema'], 'cor': s['cor'], 'destaque': carta(s['destaque'])['id'],
                          'deck': {'main': main, 'extra': []}, 'bonus': ids(s['bonus'])}
for k, a in ARQUETIPOS.items():
    trilha = []
    for nv, nome, q in a['trilha']:
        c = carta(nome)
        if c['limite'] == 0: raise SystemExit(f'trilha {k}: {nome} é proibida')
        trilha.append([nv, c['id'], q])
    assert all(trilha[i][0] <= trilha[i + 1][0] for i in range(len(trilha) - 1)), k
    out['arquetipos'][k] = {'nome': a['nome'], 'icone': a['icone'], 'desbloqueio': a['desbloqueio'], 'kit': ids(a['kit']), 'trilha': trilha,
                            'estrutura': estrutura(k, a) if k in RACAS_ESTR else None,
                            'destaque': (ids(a['kit'][:1]) or [out['starters'][k]['destaque']])[0]}
out['oponentes'] = [montar(o) for o in HISTORIA]
out['extras'] = [montar(o) for o in EXTRAS] + [montar_ac(o) for o in ACADEMIA]
out['genericos'] = [montar(o) for o in GENERICOS]
for a in avisos: print('aviso', a)
json.dump(out, open(f'{pub}/data/campanha.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('campanha:', len(out['starters']), 'decks iniciais,', len(out['arquetipos']), 'arquétipos,', len(out['oponentes']), 'oponentes,',
      len(out['extras']), 'extras,', len(out['genericos']), 'genéricos')
