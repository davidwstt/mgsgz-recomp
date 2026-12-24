<div align="center">

<img src="icon.png" alt="Ground Zeroes Recomp" width="160">

# MGSV: Ground Zeroes Recomp

### Metal Gear Solid V: Ground Zeroes — on the Nintendo Switch

*A static recompilation of the Xbox 360 version, built from **your own** copy of the game.*

[![Version](https://img.shields.io/badge/version-0.1-c9992f?style=for-the-badge)](#-install)
[![Platform](https://img.shields.io/badge/Nintendo%20Switch-homebrew-c9992f?style=for-the-badge&logo=nintendoswitch&logoColor=white)](#-install)
[![Status](https://img.shields.io/badge/status-alpha-f0a500?style=for-the-badge)](#-performance)
[![License](https://img.shields.io/badge/license-GPL--3.0-2b6cb0?style=for-the-badge)](LICENSE)

<a href="https://davidwstt.github.io/mgsgz-recomp/"><img src="https://img.shields.io/badge/%E2%96%B6%20%20OPEN%20THE%20INSTALLER-111111?style=for-the-badge&labelColor=c9992f" alt="Open the installer" height="44"></a>
&nbsp;
<a href="https://www.youtube.com/@Davidwstt"><img src="https://img.shields.io/badge/YouTube-@Davidwstt-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube @Davidwstt" height="44"></a>

**🇬🇧 English** · [🇧🇷 Português](#-português)

</div>

---

> [!IMPORTANT]
> **You need your own legal copy of the game** (the Xbox 360 disc). No game discs, assets or data files are hosted here: the installer builds the package **in your browser**, from your files, and nothing from your game is uploaded anywhere.

## 🎮 Install

**What you need:** a Switch that runs homebrew, an SD card with about 2 GB free, and your Ground Zeroes Xbox 360 disc as an `.iso` file (one disc).

1. Open the **[installer](https://davidwstt.github.io/mgsgz-recomp/)** on a PC.
2. **Choose your game:** pick the `.iso`. The installer checks that it is Ground Zeroes (title ID `4B4E085C`) and the supported version.
3. Click **Create `mgsgz-nx.zip`** and wait: it downloads the program and the shaders and packs them with your game.
4. **Extract the zip to the root of the SD card** (`sdmc:/`).
5. Launch with **full RAM**: hold **R** while opening any game (title takeover) and start Ground Zeroes from the Homebrew menu, or install a forwarder (Sphaira → *Install Forwarder*, **39‑bit** address space). Applet mode does not have enough memory.

## 📊 Performance

Measured on a real Nintendo Switch, handheld, 540p, inside Camp Omega:

| | |
|:--|:--:|
| **In play** | 21–28 fps |
| **Opening cutscene** | about 14 fps |

The in‑game **Graphics** menu has presets and options for grass, bushes, shadows, small objects, effects and models.

## ⚠️ Known issues

- The opening cutscene is slow, and the frame rate drops where a lot is on screen.
- It is an early alpha: expect other bugs, and please [report them](../../issues/new/choose).

## 🩺 Troubleshooting

<details>
<summary><b>“Different version / not supported”</b></summary>

The supported disc's `Default.xex` has the SHA‑256 `623a7321…0cc983` (21,610,496 bytes). The installer shows your game's SHA‑256: send it to us so we can look at supporting more versions.
</details>

<details>
<summary><b>“Not Ground Zeroes”</b></summary>

The disc image is another game. *The Phantom Pain* has [its own installer](https://davidwstt.github.io/mgsv-recomp/).
</details>

<details>
<summary><b>Missing file / incomplete copy</b></summary>

Use the complete `.iso` file, not single files copied out of it.
</details>

<details>
<summary><b>Any other error</b></summary>

On the installer page click **📋 Copy log to report** and paste it into an Issue.
</details>

## 🤝 Credits

A project by **[Davidwstt](https://www.youtube.com/@Davidwstt)**.

Built on the work of many people:

- **ReXGlue** — the Xbox 360 static recompiler toolkit
- **Renut** — the renderer (reuse permitted by its author)
- **renut_nx_ultimate_base** and **renut‑nx** — the Switch base
- The ports whose fixes the base carries: **sa2‑nx**, **NetherSX2_nx**, **battd_nx**, **bejeweled3‑nx / zuma**
- The web installer: **renut_nx_ultimate_installer** (from the rr6‑nx, kameo‑nx and bejeweled3‑nx installers, ChanseyIsTheBest) and the nfsmw‑nx installer's download flow (StevensND)
- libmspack's LZX (in `wasm/lzx`), which also opens Ground Zeroes' own wrapped files

## ⚖️ License & legal

Licensed under **GPL‑3.0** — see [LICENSE](LICENSE).

*Metal Gear Solid V: Ground Zeroes* and related marks belong to **Konami**. This is a non‑profit, fan‑made preservation project, **not affiliated with or endorsed by Konami**. No game discs or data files are distributed here: everyone uses their own legal copy. **If any rights holder asks, the project is taken down immediately.** See the [full notice](docs/AVISO.md).

---

<div align="center">

## 🇧🇷 Português

</div>

> [!IMPORTANT]
> **Você precisa da sua própria cópia legal do jogo** (o disco de Xbox 360). Nenhum disco, arquivo ou dado do jogo fica aqui: o instalador monta o pacote **no seu navegador**, a partir dos seus arquivos, e nada do seu jogo é enviado para lugar nenhum.

### 🎮 Como instalar

**Você precisa de:** um Switch que roda homebrew, um cartão SD com uns 2 GB livres e o seu disco de Ground Zeroes de Xbox 360 como arquivo `.iso` (um disco só).

1. Abra o **[instalador](https://davidwstt.github.io/mgsgz-recomp/)** num PC.
2. **Escolha o jogo:** selecione o `.iso`. O instalador confere se é o Ground Zeroes (title ID `4B4E085C`) e a versão suportada.
3. Clique em **Criar `mgsgz-nx.zip`** e espere: ele baixa o programa e os shaders e junta com o seu jogo.
4. **Extraia o zip na raiz do cartão SD** (`sdmc:/`).
5. Abra com a **RAM cheia**: segure **R** ao abrir qualquer jogo (title takeover) e inicie o Ground Zeroes pelo menu Homebrew, ou instale um forwarder (Sphaira → *Install Forwarder*, Address Space **39‑bit**). O modo applet não tem memória suficiente.

### 📊 Desempenho

Medido num Nintendo Switch de verdade, no modo portátil, 540p, dentro do Camp Omega:

| | |
|:--|:--:|
| **Jogando** | 21–28 fps |
| **Cena de abertura** | cerca de 14 fps |

O menu **Gráficos** do jogo tem modos prontos e opções de grama, arbustos, sombras, objetos pequenos, efeitos e modelos.

### ⚠️ Problemas conhecidos

- A cena de abertura é lenta, e o fps cai onde há muita coisa na tela.
- É um alpha inicial: espere outros erros e, por favor, [relate](../../issues/new/choose).

### 🩺 Problemas?

- **"Versão diferente / não suportada":** o `Default.xex` suportado tem o SHA‑256 `623a7321…0cc983` (21.610.496 bytes). O instalador mostra o SHA‑256 do seu jogo: mande para a gente.
- **"Não é o Ground Zeroes":** a imagem é de outro jogo. O *The Phantom Pain* tem [o instalador dele](https://davidwstt.github.io/mgsv-recomp/).
- **Falta arquivo / cópia incompleta:** use o `.iso` completo, não arquivos copiados de dentro dele.
- **Qualquer outro erro:** clique em **📋 Copiar log para relatar** na página e cole numa Issue.

### 🤝 Créditos

Um projeto de **[Davidwstt](https://www.youtube.com/@Davidwstt)**. Construído sobre o trabalho de muita gente: veja a [lista completa](#-credits) acima.

### ⚖️ Licença e aviso legal

Licenciado sob **GPL‑3.0** — veja o [LICENSE](LICENSE).

*Metal Gear Solid V: Ground Zeroes* e marcas relacionadas pertencem à **Konami**. Este é um projeto de preservação **feito por fãs, sem fins lucrativos**, **não afiliado nem endossado pela Konami**. Nenhum disco ou dado do jogo é distribuído aqui: cada pessoa usa a própria cópia legal. **Se qualquer detentor de direitos pedir, o projeto é removido imediatamente.** Veja o [aviso completo](docs/AVISO.md).
