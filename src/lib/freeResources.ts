export const guides=[
 {slug:'excel-budget',title:'Create a simple monthly budget in Excel',description:'Practice SUM, subtraction and currency formatting with a fictional Rwandan monthly budget.',sections:[
 ['Set up your worksheet','Open a blank workbook. In A1 type Category and in B1 type Amount (RWF). Enter Transport, Food, Airtime and Savings in A2:A5. Use fictional amounts 10000, 30000, 5000 and 15000 in B2:B5.'],
 ['Calculate the total','Type Total in A6. In B6 enter =SUM(B2:B5). The result should be 60000. In A8 type Planned income; in B8 enter 80000. In B9 enter =B8-B6 to calculate remaining funds. The answer should be 20000.'],
 ['Format and verify','Select B2:B9 and apply a number format with a thousands separator. Change Transport to 12000 and check that the total becomes 62000 and the remaining amount becomes 18000. Save the workbook under a meaningful name.'],
 ['Practice challenge','Add a new expense row above the total, check the formula range and create a column chart using category names and expense values. Use fictional data only.']]},
 {slug:'word-professional-letter',title:'Write a professional letter in Microsoft Word',description:'Learn how to structure, format and export a clear professional letter.',sections:[
 ['Prepare the document','Open a blank document and set a readable font, such as Calibri or Arial, at 11 or 12 points. Add your fictional contact information and the date at the top.'],
 ['Organize the message','Write the recipient name, a clear subject line, greeting, short opening paragraph, main request and closing. Use paragraphs rather than adding many empty lines.'],
 ['Check your layout','Use consistent alignment and paragraph spacing. Review spelling, names and dates. Select File, Save As and save an editable DOCX copy. Use Export or Save As PDF to create a version for sharing.'],
 ['Practice challenge','Write a one-page fictional request for training information. Check the print preview for unwanted blank pages and verify that the PDF opens correctly.']]},
 {slug:'safe-internet-research',title:'Find and evaluate reliable information online',description:'Learn practical search techniques and safer browsing habits for school and work.',sections:[
 ['Define your question','Write a specific question before searching. Use a few precise keywords, such as beginner computer training Rwanda, and refine them when results are too broad.'],
 ['Compare sources','Inspect the publisher, publication date, evidence and purpose of each page. Compare important claims with another independent reliable source. A high search ranking alone is not evidence of accuracy.'],
 ['Protect your information','Check the domain before entering a password. HTTPS protects the connection but does not guarantee the website is trustworthy. Avoid unexpected downloads, unsolicited sign-in prompts and sharing verification codes.'],
 ['Practice challenge','Find two credible sources on a learning topic. Record the title, URL, date and three findings from each. Explain why you trust each source and identify any limitations.']]}
] as const;
