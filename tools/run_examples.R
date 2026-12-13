# Führt die Beispiele eines R-Cheatsheets aus und speichert Code, Ausgabe und Grafik.
#
# Aufruf im Repo-Ordner:
#   Rscript tools/run_examples.R <ordner>              alle Beispiele
#   Rscript tools/run_examples.R <ordner> id1,id2      nur diese Beispiele
# Unter Linux für 3D-Bilder (rgl):  xvfb-run -a Rscript tools/run_examples.R <ordner>
#
# Liest   <ordner>/build/config.json und <ordner>/build/examples.txt
# Schreibt <ordner>/build/examples.json und Grafiken nach <ordner>/ex/
#
# Format von examples.txt: Blöcke, die mit "### schluessel1, schluessel2 | flags" beginnen.
# Flags: 3d (Standbild des rgl-Fensters), noimg (keine Grafik speichern),
#        noeval: Text (nicht ausführen, Text erscheint statt Ausgabe).

suppressPackageStartupMessages({library(evaluate); library(jsonlite)})
args <- commandArgs(TRUE)
if (!length(args)) stop("Ordner des Cheatsheets angeben, z.B. Rscript tools/run_examples.R lidR")
dir <- args[1]
only <- if (length(args) > 1) strsplit(args[2], ",")[[1]] else NULL
cfg <- fromJSON(file.path(dir, "build", "config.json"), simplifyVector = TRUE)
pkg <- cfg$package
suppressPackageStartupMessages(library(pkg, character.only = TRUE))
has3d <- requireNamespace("rgl", quietly = TRUE)
if (has3d) suppressPackageStartupMessages(library(rgl))
W <- if (!is.null(cfg$runner$width)) cfg$runner$width else 720
H <- if (!is.null(cfg$runner$height)) cfg$runner$height else 460
if (has3d) r3dDefaults$windowRect <- c(0, 0, W, H)
options(width = 78)
for (l in cfg$runner$hidden_setup) eval(parse(text = l), envir = globalenv())
drop <- cfg$runner$drop_lines

txt <- readLines(file.path(dir, "build", "examples.txt"), encoding = "UTF-8")
starts <- grep("^### ", txt)
ends <- c(starts[-1] - 1, length(txt))
imgdir <- file.path(dir, "ex"); dir.create(imgdir, showWarnings = FALSE)
jf <- file.path(dir, "build", "examples.json")
old <- if (file.exists(jf)) fromJSON(jf, simplifyVector = FALSE) else list()
res <- if (!is.null(old$ex)) old$ex else old          # alte, flache Dateien weiter lesen
n_err <- 0
for (b in seq_along(starts)) {
  head <- sub("^### ", "", txt[starts[b]])
  parts <- strsplit(head, " \\| ")[[1]]
  keys <- trimws(strsplit(parts[1], ",")[[1]])
  flag <- if (length(parts) > 1) parts[2] else ""
  code <- txt[(starts[b] + 1):ends[b]]
  while (length(code) && code[length(code)] == "") code <- code[-length(code)]
  code <- paste(code, collapse = "\n")
  id <- gsub("[^A-Za-z0-9_]", "", keys[1]); if (id == "") id <- paste0("k", b)
  if (!is.null(only) && !(id %in% only)) next
  cat(sprintf("[%d] %s ...", b, id))
  t0 <- Sys.time(); out <- character(); img <- NULL; note <- NULL
  if (startsWith(flag, "noeval")) {
    note <- sub("^noeval:\\s*", "", flag)
  } else {
    env <- new.env(parent = globalenv()); set.seed(42)
    ev <- evaluate(code, envir = env, new_device = TRUE, stop_on_error = 0L)
    plots <- list()
    for (e in ev) {
      if (is.character(e)) out <- c(out, gsub("\r[^\n]*", "", e))
      else if (inherits(e, "recordedplot")) plots[[length(plots) + 1]] <- e
      else if (inherits(e, "message")) out <- c(out, paste0("Meldung: ", sub("\n$", "", conditionMessage(e))))
      else if (inherits(e, "warning")) { if (!grepl("font family", conditionMessage(e))) out <- c(out, paste0("Warnung: ", conditionMessage(e))) }
      else if (inherits(e, "error")) out <- c(out, paste0("FEHLER: ", conditionMessage(e)))
    }
    fn <- file.path(imgdir, paste0(id, ".png"))
    if (grepl("3d", flag) && has3d && cur3d() != 0) {
      view3d(theta = 0, phi = -60, zoom = 0.8); Sys.sleep(0.5)
      snapshot3d(fn, webshot = FALSE, width = W, height = H); img <- basename(fn)
    } else if (length(plots) && !grepl("noimg", flag)) {
      ragg::agg_png(fn, width = W, height = H, res = 110, background = "white")
      replayPlot(plots[[length(plots)]]); dev.off(); img <- basename(fn)
    }
    if (has3d) while (length(rgl.dev.list())) close3d()
  }
  out <- unlist(strsplit(paste(out, collapse = "\n"), "\n"))
  for (d in drop) out <- out[!grepl(d, out)]
  while (length(out) && trimws(out[1]) == "") out <- out[-1]
  while (length(out) && trimws(out[length(out)]) == "") out <- out[-length(out)]
  out <- out[!(c(FALSE, trimws(out[-1]) == "") & trimws(out) == "")]
  if (length(out) > 32) out <- c(out[1:30], sprintf("… (%d weitere Zeilen)", length(out) - 30))
  if (any(grepl("^FEHLER", out))) n_err <- n_err + 1
  ms <- round(as.numeric(difftime(Sys.time(), t0, units = "secs")), 1)
  res[[id]] <- list(keys = as.list(keys), code = code, out = paste(out, collapse = "\n"), img = img, note = note, secs = ms)
  cat(sprintf(" %.1fs %s\n", ms, if (any(grepl("^FEHLER", out))) "!!! FEHLER" else ""))
}
meta <- list(package = pkg, version = paste(pkg, as.character(packageVersion(pkg))),
             r = R.version$version.string, date = format(Sys.Date()))
write_json(list(meta = meta, ex = res), jf, auto_unbox = TRUE, pretty = TRUE, null = "null")
cat(sprintf("\nFertig: %d Beispiele in der Datei, %d der ausgeführten mit Fehler. Gespeichert in %s\n", length(res), n_err, jf))
