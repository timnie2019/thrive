/**
 * One-page resume generator matching the canada-job-search-coach template:
 * Times New Roman, centered name/contact header, right-aligned dates via tab
 * stops, and a bottom-border rule under each section header.
 *
 * Usage:
 *   node generate_resume.js path/to/resume-data.json path/to/output.docx
 *
 * resume-data.json shape:
 * {
 *   "name": "Jane Doe",
 *   "phone": "555-123-4567",
 *   "email": "jane@example.com",
 *   "location": "Toronto, Ontario",
 *   "linkedin": "linkedin.com/in/jane-doe",           // optional
 *   "skills": [                                        // "SKILLS SUMMARY" bullets
 *     ["Statistical Analysis: ", "Regression, predictive modeling (Python, R)"],
 *     ["Data & Visualization: ", "Power BI, SQL, Excel"]
 *   ],
 *   "experience": [
 *     {
 *       "title": "Data Analyst",
 *       "date": "July 2025 - Present",
 *       "company": "Acme Corp, Toronto, Ontario",
 *       "bullets": ["Did X, improving Y by Z%", "Did A, enabling B"]
 *     }
 *   ],
 *   "certifications": [["Google Data Analytics Professional Certificate", "2023"]],
 *   "education": {
 *     "school": "University of Waterloo",
 *     "date": "September 2019 - June 2024",
 *     "program": "Bachelor of Mathematics, Honours Biostatistics with Co-operative Program",
 *     "coursework": "Regression Analysis, Predictive Modeling, Python for Data Analysis"
 *   }
 * }
 *
 * After generating, ALWAYS validate with the docx skill's validate.py, and
 * confirm the page count is exactly 1 (convert to PDF with soffice.py, then
 * pdfinfo) before treating the resume as done. If it overflows one page, trim
 * bullets (drop the least relevant one or two) rather than shrinking fonts
 * below 10pt or margins below ~0.5in — readability matters more than fitting
 * every bullet.
 */
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat,
  ExternalHyperlink, TabStopType, TabStopPosition, BorderStyle
} = require("docx");

const FONT = "Times New Roman";
const border = { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 1 };

function sectionHeader(text) {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    border: { bottom: border },
    children: [new TextRun({ text, bold: true, font: FONT, size: 22 })]
  });
}

function bullet(children) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 20 },
    children
  });
}

function boldLead(lead, rest) {
  return bullet([
    new TextRun({ text: lead, bold: true, font: FONT, size: 20 }),
    new TextRun({ text: rest, font: FONT, size: 20 })
  ]);
}

function titleDateLine(title, date) {
  return new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    spacing: { after: 0 },
    children: [
      new TextRun({ text: title, bold: true, font: FONT, size: 21 }),
      new TextRun({ text: `\t${date}`, bold: true, font: FONT, size: 21 })
    ]
  });
}

function plainLine(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 40 },
    children: [new TextRun({ text, font: FONT, size: 21, ...opts })]
  });
}

function tabLine(left, right, opts = {}) {
  return new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    spacing: { after: 0 },
    children: [
      new TextRun({ text: left, font: FONT, size: 20, ...opts }),
      new TextRun({ text: `\t${right}`, font: FONT, size: 20, ...opts })
    ]
  });
}

function buildDoc(data) {
  const children = [];

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: data.name, bold: true, font: FONT, size: 40 })]
  }));

  const contactParts = [data.phone, data.email, data.location].filter(Boolean).join(" | ");
  const contactRuns = [new TextRun({ text: contactParts + (data.linkedin ? " | " : ""), font: FONT, size: 20 })];
  if (data.linkedin) {
    contactRuns.push(new ExternalHyperlink({
      link: data.linkedin.startsWith("http") ? data.linkedin : `https://${data.linkedin}`,
      children: [new TextRun({ text: data.linkedin, font: FONT, size: 20, style: "Hyperlink" })]
    }));
  }
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: contactRuns }));

  children.push(sectionHeader("SKILLS SUMMARY"));
  data.skills.forEach(([lead, rest]) => children.push(boldLead(lead, rest)));

  children.push(sectionHeader("WORK EXPERIENCE"));
  data.experience.forEach(job => {
    children.push(titleDateLine(job.title, job.date));
    children.push(plainLine(job.company));
    job.bullets.forEach(b => children.push(bullet([new TextRun({ text: b, font: FONT, size: 20 })])));
  });

  if (data.certifications && data.certifications.length) {
    children.push(sectionHeader("CERTIFICATIONS"));
    data.certifications.forEach(([name, year]) => children.push(tabLine(name, year)));
  }

  if (data.education) {
    children.push(sectionHeader("EDUCATION"));
    children.push(tabLine(data.education.school, data.education.date, { bold: true, size: 21 }));
    children.push(plainLine(data.education.program));
    if (data.education.coursework) {
      children.push(new Paragraph({
        spacing: { after: 0 },
        children: [new TextRun({ text: `Relevant Coursework: ${data.education.coursework}`, italics: true, font: FONT, size: 20 })]
      }));
    }
  }

  return new Document({
    numbering: {
      config: [{
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 260, hanging: 200 } } }
        }]
      }]
    },
    styles: { default: { document: { run: { font: FONT, size: 20 } } } },
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 620, right: 860, bottom: 500, left: 860 }
        }
      },
      children
    }]
  });
}

(async () => {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath) {
    console.error("Usage: node generate_resume.js <resume-data.json> <output.docx>");
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  const doc = buildDoc(data);
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log("Wrote", outputPath);
})();
