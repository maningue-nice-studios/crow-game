# Corre, Corvo! (working name)

**▶ Play here · Jogar aqui: <https://maningue-nice-studios.github.io/crow-game/>**

*[Português mais abaixo.](#português)*

It's four in the afternoon on Avenida Marginal in Maputo, and the crows want to land on your head. Dodge their shadows, shake them off, and fill the bins with rubbish on your way to the door. The cleaner the beach, the fewer crows come tomorrow. Clean all of it and the gulls and terns come back.

A small game by **Maningue Nice Studios**: Natu, Vivianne and Carlos. It began with a walk Natu took along the Marginal. Nobody ever hurts a crow.

![Running from the crows on the beach](screenshot.png)

## Play

[Play it online](https://maningue-nice-studios.github.io/crow-game/), or open `index.html` from a copy on your own computer. Nothing to install or build. The online game is the `main` branch, so a change pushed there goes live by itself.

| | Keyboard | Phone or tablet |
|---|---|---|
| Run | Arrows or WASD | Drag on the left side |
| Dodge, or shake off a crow | Space | Round button |
| Pause / sound | P / M | Buttons at the top |

The game follows the browser's language and has a button to change it.

## Still for the team to decide

These are placeholders at the top of `js/config.js`:

| Choice | For now |
|---|---|
| The name | "Corre, Corvo!" (`NAME`) |
| Who is running | A made-up person in a red T-shirt (`RUNNER`) |
| What is behind the door | Home (`DOOR`; `'cafe'` and `'friend'` also have their words, and the café an awning) |
| Languages | Portuguese and English, both complete (`js/texts.js`) |
| What comes next | Nothing added yet: black T-shirt, snack, nest and Inhaca are ideas |

A licence has not been chosen yet either.

## Counting visits

Visits are counted with [GoatCounter](https://www.goatcounter.com), without cookies: how many people open the game, press play and get to the end of an afternoon. It is set up in [`visits.js`](https://github.com/maningue-nice-studios/maningue-nice-studios.github.io/blob/main/visits.js) on the studio page, and the game plays the same without it.

## For testing

`js/config.js` holds every number that sets the difficulty. The rules in `js/sim.js` run without a browser, so pretend players can test them:

```
node --test tests/rules.test.js tests/texts.test.js
node tests/players.js 0     # 0-1 only run for the door, 2-4 clean (beginner, average, good)
```

Carlos's test, that nobody can win without picking anything up, is one of them.

## What is real

The avenue, the bay, the time of day, the direction of the light, the grey-necked house crow, and the gulls and terns. The buildings are made up, and so is the length of the beach. The facts shown between afternoons come from Club of Mozambique, [2 December 2026](https://clubofmozambique.com/news/mozambique-experts-urge-new-census-of-invasive-indian-house-crows-in-greater-maputo-to-inform-control-efforts/) and [14 December 2026](https://clubofmozambique.com/news/mozambique-indian-house-crow-increasingly-invasive-and-threatening-in-maputo-city/). That the crows chase people on the Marginal comes from Natu's walk.

## Credits

All pictures, sounds and music are made by the code in this repository. Fonts: Bowlby One and Barlow Semi Condensed (SIL Open Font License, in `fonts/`).

With thanks to [Cape of Good Shots](https://github.com/karischoonbee/overstrand_photography_sim) by karischoonbee and [Mabamba](https://github.com/soldierinwhite/mabamba) by soldierinwhite, which the studio's first game, [Giants of Tofo](https://github.com/nlauchande/giants-of-tofo), is built on. This game shares no code with them.

## Português

São quatro da tarde na Avenida Marginal, em Maputo, e os corvos querem pousar na tua cabeça. Foge das sombras, sacode os corvos e enche os caixotes de lixo a caminho da porta. Quanto mais limpa ficar a praia, menos corvos vêm amanhã. Limpa-a toda e as gaivotas e os garajaus voltam.

[Joga aqui](https://maningue-nice-studios.github.io/crow-game/), sem instalar nada. Corre com as setas ou WASD e usa o Espaço para fintar e sacudir. No telemóvel, arrasta o dedo no lado esquerdo e usa o botão redondo. As escolhas que ainda são da equipa (o nome, quem corre, o que há atrás da porta) estão no início de `js/config.js`.
