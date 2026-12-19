PDF = engineering-math-guide.pdf
TEX = main.tex

all: $(PDF)

$(PDF): $(TEX) chapters/*.tex
	xelatex -interaction=nonstopmode -halt-on-error $(TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(TEX)
	mv main.pdf $(PDF)

clean:
	rm -f *.aux *.log *.out *.toc *.fdb_latexmk *.fls main.pdf
