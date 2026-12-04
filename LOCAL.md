# VERITAS + NOUS

1. Extract the GitHub repository ZIP to a folder.
2. Start the existing NOUS/Ollama installation. Check `ollama list` for `qwen3.5:4b`.
3. Double-click `START-VERITAS.bat` (Python 3.9+ required). The local page opens at `http://127.0.0.1:8777`.
4. Upload a document. The application uses the existing Ollama model; no paid API or browser WebGPU is needed. The first use downloads the JSZip and PDF.js libraries if absent. They are cached for future offline use. The optional English detector requires separate initial model/library downloads and is not guaranteed offline.

To use another installed model, set `VERITAS_OLLAMA_MODEL` before launch. The runner binds only to localhost. Do not expose Ollama to the internet. This does not modify NOUS itself. PDF exports are reflowed; Office layout may change. Always review the edited text and citations. No detector can certify human authorship.
