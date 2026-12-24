PDF = engineering-math-guide.pdf
TEX = main.tex
CS_PDF = engineering-math-cheatsheet.pdf
CS_TEX = cheatsheet.tex
WB_PDF = engineering-math-workbook.pdf
WB_TEX = workbook.tex

all: $(PDF) $(CS_PDF) $(WB_PDF)

$(PDF): $(TEX) chapters/*.tex
	xelatex -interaction=nonstopmode -halt-on-error $(TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(TEX)
	mv main.pdf $(PDF)

$(CS_PDF): $(CS_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(CS_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(CS_TEX)
	mv cheatsheet.pdf $(CS_PDF)

$(WB_PDF): $(WB_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(WB_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(WB_TEX)
	mv workbook.pdf $(WB_PDF)

cheatsheet: $(CS_PDF)
workbook: $(WB_PDF)

clean:
	rm -f *.aux *.log *.out *.toc *.fdb_latexmk *.fls main.pdf cheatsheet.pdf workbook.pdf
