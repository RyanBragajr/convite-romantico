<div align="center">

# 💌 Convite Romântico

**Um site fofo pra chamar alguém pra sair, onde o botão "Não" foge de você.**

<a href="https://ryanbragajr.github.io/convite-romantico/">
  <img src="https://img.shields.io/badge/ABRIR%20O%20CONVITE-e8457a?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Abrir o convite">
</a>

🔗 **https://ryanbragajr.github.io/convite-romantico/**

![Todos os direitos reservados](https://img.shields.io/badge/©%202026%20Braguinha-todos%20os%20direitos%20reservados-4a2b38?style=flat-square)

> 🔒 **Projeto pessoal.** O código está público só pra visualização: usar, copiar ou modificar só com autorização do autor.

<br>

<img src="docs/01-pergunta.jpg" width="200" alt="Pergunta com o botão Não fugindo">&nbsp;
<img src="docs/02-quando.jpg" width="200" alt="Escolha de dia e horário">&nbsp;
<img src="docs/03-programa.jpg" width="200" alt="Escolha do programa">&nbsp;
<img src="docs/05-final.jpg" width="200" alt="Resumo final do encontro">

<br><br>

![HTML](https://img.shields.io/badge/HTML-e34f26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572b6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![Sem frameworks](https://img.shields.io/badge/sem%20frameworks-ffd6e3?style=flat-square)
![Feito com Claude Code](https://img.shields.io/badge/feito%20com-Claude%20Code-d97757?style=flat-square)

</div>

---

## ✨ Como funciona

| # | Tela | O que acontece |
|:-:|---|---|
| 1 | 💌 **Abertura** | "Oi! Tenho uma pergunta pra te fazer…" + botão **Abrir** |
| 2 | 🥺 **A pergunta** | "Quer sair comigo?" O **Não foge** do dedo/mouse, troca de frase a cada tentativa e o **Sim vai crescendo** |
| 3 | 😳 **Reação** | "Espera… você disse SIM mesmo??" |
| 4 | 🗓️ **Quando** | Dia no calendário + período (manhã, tarde, noite, tanto faz) **ou** horário exato |
| 5 | 🎟️ **Programa** | Cinema, barzinho, piquenique, esportes, academia, jogar… (pode marcar vários) |
| 6 | 🍽️ **Comida** | Pizza, japonês, hambúrguer, açaí… (pode marcar vários) |
| 7 | 🥰 **É um encontro!** | Resumo do plano + chuva de corações + **Mandar no WhatsApp** ou **Copiar o plano** |

### 🙅 E se a pessoa realmente não quiser?

Depois de 8 tentativas o "Não" cansa de fugir: vira um botãozinho **"prefiro não"** no canto inferior direito, e aí o clique vale de verdade. Ele leva para uma tela tranquila:

> **Tudo bem!** Valeu pela sinceridade. Sem climão, prometo 😊

Dali a pessoa pode responder no WhatsApp ou clicar em "cliquei sem querer" pra voltar.

### 🔒 Privacidade

- Nenhum número de telefone fica no código. O botão do WhatsApp abre o app e **a própria pessoa escolhe o contato**.
- Nada é salvo em servidor: as respostas só existem no celular dela até ela mandar.

<details>
<summary><b>📸 Ver todas as telas</b></summary>
<br>
<div align="center">
<img src="docs/preview.jpg" width="260" alt="Abertura">&nbsp;
<img src="docs/01-pergunta.jpg" width="200" alt="Pergunta">&nbsp;
<img src="docs/02-quando.jpg" width="200" alt="Quando">
<br><br>
<img src="docs/03-programa.jpg" width="200" alt="Programa">&nbsp;
<img src="docs/04-comida.jpg" width="200" alt="Comida">&nbsp;
<img src="docs/05-final.jpg" width="200" alt="Final">
</div>
</details>

---

## 🎨 Personalizar

Tudo que aparece na tela fica em **[`js/config.js`](js/config.js)**. Não precisa mexer no resto.

| Quero mudar… | Onde |
|---|---|
| Meu nome (vai na mensagem do WhatsApp) | `seuNome` |
| Nome da pessoa (opcional, vazio = sem nome) | `paraQuem` |
| Número de WhatsApp fixo (opcional) | `whatsapp`, com DDI+DDD só números, ex.: `5511987654321` |
| Cores | `cores` |
| Modo claro/escuro e o botão 🌙/☀️ | `tema.padrao` (`"auto"` segue o celular, `"claro"` ou `"escuro"`), `tema.botao`, cores do escuro em `tema.escuro` |
| Textos de qualquer tela | `titulo`, `texto`, `botao` dentro de cada tela |
| Frases do "Não" e provocações | `pergunta.frasesNao`, `pergunta.provocacoes` |
| Quando o "Não" cansa e vai pro cantinho | `pergunta.cansaDepoisDe` (0 = foge pra sempre) |
| Tela de quando a pessoa diz não | `recusa` |
| Períodos do dia / campo de hora exata | `quando.periodos`, `quando.rotuloHoraExata` |
| Programas e comidas | `programa.opcoes`, `comida.opcoes` (emoji + nome) |
| Só uma escolha em vez de várias | `multiplo: false` |
| Desligar uma tela inteira | `ativa: false` |
| Mensagem que chega no WhatsApp | `final.mensagem` |
| Crédito e direitos autorais no rodapé | `credito` |

**Foto ou GIF no lugar do emoji:** coloque o arquivo em `img/` e preencha `imagem: "img/arquivo.gif"` na tela que quiser.

Palavras entre chaves são trocadas sozinhas: `{seuNome}`, `{nome}`, `{data}`, `{horario}` ("às 19h", "à noite"), `{hora}`, `{programa}`, `{comida}`, `{etapa}`.

---

## 💻 Rodar no seu PC

Dê dois cliques no `index.html`. Ou, com servidor local:

```bash
python -m http.server 5500
```

e abra http://localhost:5500

## 🚀 Atualizar o site publicado

O site está no **GitHub Pages**. Depois de mudar qualquer coisa:

```bash
git add .
git commit -m "muda textos do convite"
git push
```

Em 1 ou 2 minutos o link já mostra a versão nova (se o celular mostrar a antiga, recarregue a página).

---

## 📁 Estrutura

```
convite-romantico/
├── index.html       → a página
├── css/style.css    → visual (cores, animações, celular)
├── js/config.js     → ⭐ textos, opções e cores
├── js/app.js        → lógica (telas, botão que foge, resumo, WhatsApp)
├── img/             → suas fotos/GIFs (opcional)
└── docs/            → prints usados neste README
```

## 💡 Inspiração

Feito a partir da engenharia reversa de 8 vídeos do TikTok no estilo *"POV: dei uma chance pro cara de TI e ele me mandou isso"*, adaptado pro português e com as ideias que mais funcionaram de cada um: o "Não" que foge, provocações que mudam, etapas com progresso em corações, resumo final e chuva de corações.

---

## 📜 Direitos autorais

Criado por **Braguinha** ([@RyanBragajr](https://github.com/RyanBragajr)).

Este é um **projeto pessoal** e **todos os direitos são reservados**. O código está público só pra visualização: **não é permitido usar este site (ou uma cópia dele) pra convidar outras pessoas, nem copiar, modificar ou publicar o código sem a minha autorização**. Os detalhes estão no [LICENSE](LICENSE).

Quer usar alguma coisa daqui? Fale comigo pelo [GitHub](https://github.com/RyanBragajr) antes 🙏

<div align="center">
<br>
Feito com 💖 por <a href="https://github.com/RyanBragajr"><b>Braguinha</b></a><br>
<sub>© 2026 Braguinha · Todos os direitos reservados</sub>
</div>
