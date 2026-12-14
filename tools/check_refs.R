# Prüft, ob jeder Referenz-Link eines R-Cheatsheets auf eine existierende Hilfeseite zeigt.
# Aufruf im Repo-Ordner:  Rscript tools/check_refs.R <ordner>
# Gilt für Links der Form <ref><Hilfeseite>. Als Hilfeseite zählt der Name der .Rd-Datei
# (z.B. ...manual.html#readLAS) oder ihr \name (z.B. rdocumentation.org/.../topics/clusplot).
suppressPackageStartupMessages(library(jsonlite))
dir <- commandArgs(TRUE)[1]
cfg <- fromJSON(file.path(dir, "build", "config.json"))
html <- paste(readLines(file.path(dir, "index.html"), encoding = "UTF-8", warn = FALSE), collapse = "\n")
hrefs <- regmatches(html, gregexpr('href="[^"]+"', html))[[1]]
hrefs <- substring(hrefs, 7, nchar(hrefs) - 1)
anchors <- unique(substring(hrefs[startsWith(hrefs, cfg$ref)], nchar(cfg$ref) + 1))
db <- tools::Rd_db(cfg$package)
topics <- c(sub("\\.Rd$", "", names(db)), vapply(db, function(rd) tools:::.Rd_get_metadata(rd, "name")[1], ""))
bad <- setdiff(anchors, topics)
cat(length(anchors), "Anker geprüft.", if (length(bad)) paste("Unbekannt:", paste(bad, collapse = ", ")) else "Alle gefunden.", "\n")
