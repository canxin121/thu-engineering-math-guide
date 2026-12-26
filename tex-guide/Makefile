PDF = engineering-math-guide.pdf
TEX = main.tex
CS_PDF = engineering-math-cheatsheet.pdf
CS_TEX = cheatsheet.tex
WB_PDF = engineering-math-workbook.pdf exam-sprint.pdf
WB_TEX = workbook.tex
ES_PDF = engineering-math-exam-sprint.pdf
ES_TEX = exam-sprint.tex

all: $(PDF) $(CS_PDF) $(WB_PDF) $(ES_PDF)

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
	mv workbook.pdf exam-sprint.pdf $(WB_PDF)

cheatsheet: $(CS_PDF)
$(ES_PDF): $(ES_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(ES_TEX)
	xelatex -interaction=nonstopmode -halt-on-error $(ES_TEX)
	mv exam-sprint.pdf $(ES_PDF)

workbook: $(WB_PDF)
exam-sprint: $(ES_PDF)

clean:
	rm -f *.aux *.log *.out *.toc *.fdb_latexmk *.fls main.pdf cheatsheet.pdf workbook.pdf exam-sprint.pdf
