# Cerebro Document QA
[Demo PT](https://danielconstante8-cyber.github.io/cerebro-document-qa/demo/?lang=pt) · [EN](README.md) · [ES](README.es.md)

Compare texto confiável de origem e Markdown convertido. Sinalize possíveis marcadores, palavras, trechos, números, símbolos e linhas de tabelas ausentes. Use `<!-- page: 1 -->` em linhas separadas; form-feed na origem também é aceito. Sem marcadores na saída de várias páginas, busca global não confirma cobertura por página. Até 200 páginas, 500.000 caracteres por entrada, 2 MB por arquivo UTF-8 TXT/MD. JSON inclui trechos, exportação após confirmação.

Não importa PDF, não faz OCR nem verifica layout visual. Extraia texto localmente primeiro (se Poppler está disponível: `pdftotext input.pdf source.txt`). Cobertura de palavras não é precisão semântica; formatação pode dar falsos positivos. Tabelas: somente linhas com |, sem certificar estrutura. Revise original. Até 80 exemplos/categoria/página, primeiros 500 trechos elegíveis. Sem telemetria ou armazenamento automático; originais preservados. MIT, testes `node tests/test.cjs`. Inspirado por relatos históricos encerrados [#4311](https://github.com/opendatalab/MinerU/issues/4311) e [#4056](https://github.com/opendatalab/MinerU/issues/4056), sem afirmar defeitos atuais.

## Auxiliar macOS (v0.1.1)
Com Swift e Apple PDFKit: `swift cli/pdf-to-page-text.swift input.pdf new-source.txt`. Extrai só camada textual, preserva todos os marcadores de página física, informa páginas sem texto, grava TXT novo sem sobrescrever. Sem OCR. Limites: PDF 100 MB, 200 páginas, 500.000 unidades UTF-16. Testado macOS com PDF sintético de 3 páginas (2 vazia), SHA-256 original inalterado; `sh tests/test-pdf.sh`. Não testado Windows/Linux.
