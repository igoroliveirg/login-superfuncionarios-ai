---
name: Imersão IA — Observatório Operacional
description: Uma jornada de aprendizagem tratada como instrumento de evolução e aplicação.
colors:
  void: "#020812"
  deep-space: "#071421"
  raised-space: "#0b1a29"
  energy-gold: "#efb94f"
  deep-gold: "#cd8f27"
  reading-cream: "#f4ede3"
  signal-cyan: "#61d8ce"
  steel-muted: "#9aabbd"
typography:
  display:
    fontFamily: "Iowan Old Style, Baskerville, Palatino Linotype, Georgia, serif"
    fontSize: "clamp(3rem, 6vw, 7.2rem)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  body:
    fontFamily: "SF Pro Text, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "SF Pro Text, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.17em"
rounded:
  control: "12px"
  scene: "16px 16px 56px 16px"
  mobile-scene: "14px 14px 36px 14px"
spacing:
  base: "8px"
  component: "24px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.energy-gold}"
    textColor: "{colors.void}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
    height: "48px"
  input:
    backgroundColor: "{colors.void}"
    textColor: "{colors.reading-cream}"
    rounded: "{rounded.control}"
    padding: "13px 15px"
    height: "52px"
---

# Design System: Imersão IA

## Overview

**Creative North Star: "Observatório Operacional"**

A interface trata aprendizado como orientação: cada rota oferece uma cena dominante que mostra posição, direção e próximo movimento. O sistema é escuro e silencioso; ouro aparece como energia aplicável e ciano apenas como sinal de inteligência ou sincronização.

**Key Characteristics:**

- Cenas editoriais assimétricas em vez de grades de cards equivalentes.
- Trajetórias, órbitas e linhas de luz como linguagem de progresso.
- Imagens autorais em escala grande, com texto e ação sempre independentes.
- Movimento lento e contextual, neutralizado por movimento reduzido.

## Colors

**The Energy Rule.** Ouro pertence a ações, progresso e estados conquistados; sua raridade sustenta a percepção de valor.

**The Signal Rule.** Ciano comunica sistema vivo, foco e sincronização. Não é uma segunda cor de marca.

## Typography

A serifada editorial expressa transformação e visão; a sans-serif sustenta operação, dados e controles. Títulos podem ocupar grande escala, mas textos de interface permanecem compactos e diretos.

**The Two Voices Rule.** Serifada para narrativa e números emblemáticos; sans-serif para toda interação e informação funcional.

## Layout

Desktop usa sidebar fixa de 232px e cenas de até 1640px. O ritmo parte de 8px, com 64–96px entre capítulos. Mobile abandona a sidebar, preserva a navegação inferior e reorganiza as cenas em uma coluna sem overflow horizontal.

Cada rota principal possui uma composição própria: portal de retomada, galeria assimétrica, instrumento orbital e passaporte digital.

## Elevation & Depth

Profundidade vem de planos azul-noite, luz direcional e sombras ambientes amplas. Bordas são discretas e estruturais. Apenas cenas dominantes recebem sombra forte; conteúdo recorrente permanece quase plano.

## Shapes

Controles usam cantos de 12px. Cenas usam um recorte assimétrico com canto inferior direito amplo, criando uma silhueta reconhecível. Círculos ficam restritos a órbitas, marcos, avatares e estados.

## Components

### Buttons

Botão primário em ouro metálico, texto escuro e peso médio-forte. Hover desloca 2px e recebe uma passagem breve de luz. Foco permanece visível e independente da cor.

### Cards / Containers

Cards não estruturam a página inteira. Casos usam imagem total; dados e formulários preferem divisores e mudança tonal. A cena principal usa o recorte assimétrico documentado em Shapes.

### Inputs / Fields

Campos em superfícies densas usam fundo rebaixado. No Perfil, os campos editoriais usam apenas linha inferior. Foco troca a linha para ouro sem remover o outline acessível global.

### Navigation

Sidebar e canvas compartilham o mesmo espaço profundo. O item ativo recebe uma faixa de energia dourada e um ponto luminoso. Mobile usa uma barra flutuante translúcida com alvos de 44px ou mais.

### Orbital Progress

O progresso combina anel principal, órbita ciano e marcador dourado. Números centrais permanecem legíveis sem animação; movimento apenas calibra o instrumento visualmente.

## Do's and Don'ts

### Do:

- **Do** usar uma única cena dominante por rota.
- **Do** variar escala, densidade e silêncio dentro da mesma gramática.
- **Do** manter texto, controles e estados acessíveis sem depender da imagem.

### Don't:

- **Don't** transformar toda informação em um card arredondado.
- **Don't** usar ciano e ouro como decoração concorrente.
- **Don't** animar todos os blocos simultaneamente ou esconder conteúdo até a animação terminar.
