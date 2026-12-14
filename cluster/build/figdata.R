# Rechnet die Daten für die Grafiken der Seite (Hero und Kapitelgrafiken).
# Aufruf im Repo-Ordner:  Rscript cluster/build/figdata.R
# Schreibt cluster/build/figdata.json; tools/build_data.py setzt die Datei in die Seite ein.
suppressPackageStartupMessages({library(cluster); library(jsonlite)})
out <- list(version = paste("cluster", packageVersion("cluster")), r = R.version$version.string)
r3 <- function(x) round(x, 3)

## Dendrogramm als Liniensegmente: Blätter in Plot-Reihenfolge auf 1..n, Knoten in der Mitte
dendro <- function(h) {
  n <- length(h$order); pos <- numeric(n); pos[h$order] <- seq_len(n)
  nx <- numeric(n - 1); ny <- h$height; seg <- list()
  xy <- function(j) if (j < 0) c(pos[-j], 0) else c(nx[j], ny[j])
  for (i in seq_len(n - 1)) {
    a <- xy(h$merge[i, 1]); b <- xy(h$merge[i, 2]); nx[i] <- (a[1] + b[1]) / 2
    seg[[length(seg) + 1]] <- c(a[1], a[2], a[1], ny[i])
    seg[[length(seg) + 1]] <- c(b[1], b[2], b[1], ny[i])
    seg[[length(seg) + 1]] <- c(a[1], ny[i], b[1], ny[i])
  }
  lapply(seg, r3)
}

## ruspini: pam, agnes, silhouette, Gap
x <- as.matrix(ruspini)
pr <- pam(ruspini, 4)
ag <- agnes(ruspini)
hc <- as.hclust(ag)
sil <- sortSilhouette(silhouette(pr))
D <- as.matrix(daisy(ruspini))[ag$order, ag$order]
out$rus <- list(
  x = unname(x[, 1]), y = unname(x[, 2]), cl = unname(pr$clustering), med = pr$id.med,
  avg = r3(pr$silinfo$avg.width), clavg = r3(unname(pr$silinfo$clus.avg.widths)),
  sil = list(cl = unname(sil[, "cluster"]), w = r3(unname(sil[, "sil_width"]))),
  ac = r3(ag$ac), seg = dendro(hc), hmax = r3(max(hc$height)),
  cut4 = r3(mean(sort(hc$height, decreasing = TRUE)[3:4])),
  agcl = unname(cutree(hc, 4))[ag$order],
  heat = as.integer(round(99 * D / max(D))))
out$avgw <- list(k = 2:8, w = r3(sapply(2:8, function(k) pam(ruspini, k)$silinfo$avg.width)))
set.seed(42)   # wie im Beispiel clusGap (run_examples.R setzt 42)
pam1 <- function(x, k) list(cluster = pam(x, k, cluster.only = TRUE))
g <- clusGap(ruspini, FUNcluster = pam1, K.max = 8, B = 100, verbose = FALSE)
out$gap <- list(k = 1:8, gap = r3(unname(g$Tab[, "gap"])), se = r3(unname(g$Tab[, "SE.sim"])),
                khat = maxSE(g$Tab[, "gap"], g$Tab[, "SE.sim"]),
                methods = sapply(eval(formals(maxSE)$method), function(m) maxSE(g$Tab[, "gap"], g$Tab[, "SE.sim"], method = m)))
## maxSE(): Beispielwerte aus der Hilfeseite clusGap
fk <- c(2, 3, 5, 4, 7, 8, 5, 4); sk <- c(1, 1, 2, 1, 1, 3, 1, 1) / 2
mets <- eval(formals(maxSE)$method)
out$maxse <- list(f = fk, se = sk, m = mets, k = unname(sapply(mets, function(M) maxSE(fk, sk, method = M))))
## Spannende Ellipsen je Cluster (wie clusplot mit span = TRUE)
out$ell <- lapply(1:4, function(k) {
  e <- ellipsoidhull(x[pr$clustering == k, , drop = FALSE])
  p <- predict(e, n.out = 60); list(x = r3(p[, 1]), y = r3(p[, 2]))
})

## agriculture: Baum, Banner, Methoden
a2 <- agnes(agriculture)
h2 <- as.hclust(a2)
out$agri <- list(lab = a2$order.lab, height = r3(a2$height), ac = r3(a2$ac),
                 seg = dendro(h2), hmax = r3(max(a2$height)),
                 x = agriculture$x, y = agriculture$y, names = rownames(agriculture),
                 cut2 = unname(cutree(h2, 2)[rownames(agriculture)]))
meth <- c("average", "single", "complete", "ward", "weighted", "gaverage")
out$methods <- list(m = meth, ac = r3(sapply(meth, function(m) agnes(agriculture, method = m)$ac)),
                    dc = r3(diana(agriculture)$dc))

## fanny: Unschärfe je nach memb.exp
re <- c(1.2, 1.4, 1.6, 1.8, 2.0, 2.2)
fz <- lapply(re, function(r) suppressWarnings(fanny(ruspini, 4, memb.exp = r)))
out$fanny <- list(r = re, dunn = r3(sapply(fz, function(f) f$coeff[2])), kcrisp = sapply(fz, `[[`, "k.crisp"))

## Gower-Rechnung für flower, Zeilen 1 und 2
fl <- flower; d <- daisy(fl); ty <- attr(d, "Types")
contrib <- sapply(seq_along(fl), function(k) {
  v <- fl[[k]]
  if (ty[k] == "N") as.numeric(v[1] != v[2])
  else { z <- as.numeric(if (is.factor(v)) unclass(v) else v); abs(z[1] - z[2]) / diff(range(z)) }
})
stopifnot(all.equal(mean(contrib), as.matrix(d)[1, 2]))
out$gower <- list(var = names(fl), name = c("winters", "shadow", "tubers", "color", "soil", "preference", "height", "distance"),
                  type = ty, a = sapply(fl, function(v) as.character(v[1])), b = sapply(fl, function(v) as.character(v[2])),
                  d = r3(contrib), total = r3(as.matrix(d)[1, 2]))
writeLines(toJSON(out, auto_unbox = TRUE, digits = NA), "cluster/build/figdata.json")
cat("figdata.json geschrieben:", file.size("cluster/build/figdata.json"), "Bytes\n")
