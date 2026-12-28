# Render di GitHub
Butuh token fine-grained untuk repo ini saja: Contents, Actions, Workflows (read and write). Token hanya lewat variabel lingkungan, jangan ditulis ke file.

```
export GH_TOKEN=... GH_REPO=<owner>/toon-release
(cd <project> && python3 check.py --audio)
bash tools/push.sh <project> proj-<nama>
bash tools/run.sh render proj-<nama> '{"chunk":"180"}'
```
Timing suara: taruh `voice.wav` di branch `proj-<nama>`, lalu `bash tools/run.sh support proj-<nama>`; hasilnya di-commit ke `web/words.json`.

Repo publik: suara di branch dan video di release bisa dilihat siapa saja.
