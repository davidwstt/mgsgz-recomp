# Instalador web do Ground Zeroes: RASCUNHO (AJUDANTE, 2026-12-16; CHEFE, 2026-12-20)

## 2026-12-20 (CHEFE)
- Repositório PRIVADO davidwstt/mgsgz-recomp. Publicar (tornar público + GitHub Pages) só quando o usuário disser.
- O mesmo jeito do MGSV (o usuário: "é só fazer igual"): game.json "shaders": false, ou seja, o deko3d_glsl.bin e
  o deko3d_shaders.bin vão prontos em release/, como no mgsv-recomp. O tradutor wasm fica para depois.
- Trazido do site do MGSV de 2026-12-20: o zip gravado direto num arquivo no Chrome/Edge (showSaveFilePicker), a tela
  acordada (Wake Lock) e o aviso "Antes de começar" (10 GB livres, Chrome/Edge no computador, aba aberta).
- Falta: release/ com o NRO final em partes de 90 MB, manifest.json com o SHA do default.xex
  (623a7321...0cc983), os dois .bin, o mgsgz.toml; o link para o site do MGSV e vice-versa.


**Nada disto foi publicado.** O usuário decide quando publicar.

- Base: o instalador do TPP que está no ar (C:\mgsv\out\mgsv-recomp-stage, sem .git e sem release\).
- Complementado com o template C:\mgsv\installer: py\, vendor\ (Pyodide), tools\ e test\.
  O site do TPP manda os shaders prontos; o do GZ monta os shaders a partir do disco do jogador, por isso precisa
  dessas peças.

## O que já funciona (testado em Node)

- **Entrada: 1 ISO.**
  - lib/xiso.js lê o ISO do GZ.
  - O title ID 4B4E085C é conferido (app.js `titleIdOf`; tools/gz_shader_records.mjs).
  - Um disco do TPP (4B4E085E) é recusado com "não é o Ground Zeroes".
- **Shaders do próprio disco:**
  - lib/gzwrap.js abre o invólucro do GZ: 0FF512ED, LZX janela 17, tamanho = u32 BE em +16 >> 12, Decrypt2 quando
    houver. Faz o XOR 0x9C e percorre os registros dos .fsop.
  - lib/sources.js ganhou os codecs `gz_fsop` e `gz_wrap`.
  - **Teste:** `node test/gz_fsop_node.mjs <ISO ou pasta>` dá **774 de 774 iguais byte a byte** ao dump completo
    (C:\gz\helper\tmp\dump_full). Testado com o ISO e com a pasta C:\gz\disc: PASS nos dois.
- **Decrypt2 em JS** (lib/gzwrap.js) conferido contra o Python (gz_decode.py) em GrModelShaders_x360.lua:
  mesmo SHA-256 (52.019 bytes, Lua limpo).
- **Os 2 shaders do default.xex** (ps_a79863f4aa8853b3, vs_a70c4f70e8ae3f38) também são achados.
  - Conserto em lib/sources.js `imageContainers`: aceitar 0x102A1110/0x102A1111. O vs_a70c4f70 tem a flag 0x10 e o
    leitor antigo nunca o achava.
  - **Total: 776 = o build do chefe.**
  - A simulação da parte de shaders do tools/make_release.py com o dump do chefe deu: 2 no xex, 774 nos registros,
    0 faltando.
- **tools/gz_shader_records.mjs** gera o `--records` do make_release.py a partir do ISO:
  `node tools/gz_shader_records.mjs <ISO> C:\gz\helper\installer_work\records.json`
  - Já gerado: C:\gz\helper\installer_work\records.json (só hashes e posições; fica FORA da pasta do instalador).
- **Textos em inglês e PT-BR** (index.html, i18n.js, README.md, docs/AVISO.md).
  - Um disco só, sem passo de DLC (game.json "dlc": false), sem números de FPS ainda.
  - Ícone: out/gz_icon.png do chefe (só texto).
- **py/ e release/shader_common.h** vêm do tree do GZ (`python tools/sync_from_base.py --base C:/gz/mgsgz-nx`).

## O que falta

1. **wasm/renut_hlsl (o tradutor de shaders do site) precisa ser recompilado do XenosRecomp do mgsgz-nx.**
   - `node test/chain_sample_node.mjs C:/gz/mgsgz-nx/out/renut_shader_dump C:/gz/mgsgz-nx/out/deko3d_shaders/glsl_opt 6 --threads=1`
     dá 1 de 6 iguais ao GLSL nativo.
   - A diferença vem do tradutor:
     - o nativo tem a constante `g_ssasrFltNeg` (SPIRV_CROSS_CONSTANT_ID_1403);
     - o nativo escreve `.xxx * .xyz` onde o wasm escreve `(.xxxx * .xyzz).xyz`.
   - Sem isso, o deko3d_glsl.bin do jogador não bate com o do release, e as variantes (variants.txt, chave = hash do
     texto) não casam.
   - Como fazer: wasm/src/translator/build_wasm_translator.sh do template (precisa do emsdk). Depois a mesma coisa
     para wasm/uam (build_wasm_uam.sh). Então chain_sample com 0 diferenças.
   - Não feito: o chefe pediu para não compilar.
   - **2026-12-16, decisão do chefe:** fica pendente. Não temos emsdk e não podemos baixar nada.
   - **Plano B:** o jeito do TPP. Os shaders vão prontos junto do site (deko3d_glsl.bin e deko3d_shaders.bin no
     release, como no mgsv-recomp), e o site não monta shaders.
   - **O usuário decide** entre:
     - (a) baixar o emsdk e recompilar o tradutor: os shaders saem do disco do jogador, e o site não carrega nada
       derivado do jogo;
     - (b) os shaders prontos no site: mais simples, mas o GLSL gerado dos shaders do jogo vai junto.
   - No caso (b): game.json "shaders": false, e os arquivos prontos entram em build.files no make_release.py.
2. **release/** (o chefe, depois do build final):
   ```
   python tools\make_release.py --port C:\gz\mgsgz-nx --nro <NRO> --game C:\gz\disc --records C:\gz\helper\installer_work\records.json --version <VERSAO> --pipeline-list <pipeline_list.bin> --file <renut.toml>
   ```
   - NRO e versão: **campos a preencher**.
   - game.json "nro" = "mgsgz-nx.nro".
   - Depois: `node test/full_node.mjs` no ISO com `--reference` (pesado: todos os shaders e variantes; rodar com a
     TRAVA livre).
3. **Os extras do disco** ($SystemUpdate, AvatarAssetPack, nxeart) estão em "skip" (fora do zip), como no TPP.
   - Os logs do PC (out/pc_runs) só mostram as aberturas que falham; nenhuma desses 3. Mas as que dão certo não
     aparecem.
   - Confirmar numa corrida com log de todas as aberturas, ou deixar como está (são pacotes do sistema, não do jogo).
4. **"vfs_index": false**, como no TPP. Ligar se o NRO do GZ lê o índice (o base, port 264).
5. **Compressão do game_root** (LZ4/ZXC, Opus, H.265: passo 8): nada configurado. O game.json não tem "lz4"/"zxc".
   - Os .pftxs grandes (> 1 MB) usam outra variante do invólucro (+16 não é o tamanho); o gzwrap.js não os abre.
     Não afeta os shaders.
6. **Caixa "já instalou? só atualize"** escondida (sem versão anterior). Religar na 2ª versão; update_only.js já
   usa game.package.
7. **Endereços a definir:** o repo público, o endereço do site, o link de Issue (index.html `#REPO_A_DEFINIR`) e o
   contador de visitas (tirado). README: VERSAO_A_DEFINIR / ENDERECO_A_DEFINIR.
8. **Estado do port no docs/AVISO.md e no README** (FPS, bugs): preencher com números do console.
9. **Antes de publicar:**
   - Conferir dados pessoais (nenhum caminho de usuário ou e-mail nos arquivos; o .gitignore já tira records.json,
     installer_work e gz-fox-names.txt).
   - Rodar `python test/check_release.py` do template.

## Consertos que servem para o template (C:\mgsv\installer e o base)

- lib/sources.js `imageContainers`: aceitar a flag 0x10 (0x102A1110/0x102A1111), não só 0x102A1100/1101. O TPP tem o
  mesmo vs_a70c4f70 no default.xex (0x148B80 na imagem): um instalador do TPP que monte os shaders sem ele perderia
  esse shader de memexport.
