// Original BRAF supplemental teaching resources. Existing database lesson and topic identifiers remain unchanged.
export type GuidedTutorial={explanation:string;steps:string[];expected:string;avoid:string;lab:string|null};
export const guidedTutorials:Record<string,GuidedTutorial>={
  "Digital Skills::Computer hardware and operating systems": {
    "explanation": "Trace the path from an input device through the operating system and CPU to RAM, screen and persistent storage. A program and its active data need working memory; saving creates persistent file data. An operating system schedules processes, manages memory, files, devices and permissions.",
    "steps": [
      "Open an authorized computer and identify its OS and storage capacity in system settings.",
      "Type 12 × 250 in a calculator, then type the result in a document.",
      "Save the document, close the editor and reopen the saved file.",
      "Explain which components are involved in each action."
    ],
    "expected": "3,000 RWF is displayed and a reopened document contains the same value.",
    "avoid": "RAM capacity and SSD capacity are not interchangeable. Do not open electrical equipment to identify components.",
    "lab": null
  },
  "Digital Skills::Typing and keyboard productivity": {
    "explanation": "Accuracy is the first target. Keyboard shortcuts act on the current selection or insertion point, so confirm what is selected before editing. Use a relaxed posture and brief breaks; keyboard layouts and shortcut mappings differ.",
    "steps": [
      "Type the fictional sentence: The training session begins at 9:00.",
      "Select only the time and replace it with 10:00.",
      "Copy the corrected sentence into a second paragraph, then undo that paste.",
      "Save the text and count uncorrected errors."
    ],
    "expected": "One correct sentence remains; the final time is 10:00. Accuracy equals correct characters divided by attempted characters × 100.",
    "avoid": "Avoid holding keys unnecessarily or measuring speed before correcting errors.",
    "lab": null
  },
  "Digital Skills::Files, folders and backups": {
    "explanation": "A file's name and path identify its location. A shortcut is not a backup; a backup must be an independent recoverable copy. Synchronization may propagate deletions. A restore test establishes whether the copy is usable.",
    "steps": [
      "Create Practice/Reports and Practice/Backup on authorized storage.",
      "Save Report_v01.txt with three fictional records.",
      "Copy it to a separate approved backup location and rename the working copy Report_v02.txt.",
      "Restore the backup to a third temporary folder and compare content."
    ],
    "expected": "Both versions are distinct; the restored copy matches v01.",
    "avoid": "Do not delete the original as a backup test. A separate copy on the same failing drive is not sufficient.",
    "lab": null
  },
  "Digital Skills::Basic troubleshooting and safe maintenance": {
    "explanation": "Troubleshooting is a controlled experiment: record the symptom, choose one reversible action, observe the result, then decide whether to escalate. Protect open work before restarting; never bypass organizational security.",
    "steps": [
      "Imagine an application is not responding. Write the time, app name and observed message.",
      "Check whether other applications respond and whether work can be saved.",
      "If authorized, close and reopen only the affected application; record the outcome.",
      "Create an escalation note if the fault persists."
    ],
    "expected": "A log distinguishes the observed problem, actions and result; unsaved work is protected as far as possible.",
    "avoid": "Avoid random changes, repeated forced shutdowns and opening electrical hardware.",
    "lab": null
  },
  "Digital Skills::Create and format a document": {
    "explanation": "Distinguish characters, paragraphs and page layout. Character formatting affects selected text; paragraph formatting affects the paragraph; margins affect the page. Use formatting to communicate hierarchy rather than decoration.",
    "steps": [
      "Create a blank A4 report and type a title, date and two paragraphs.",
      "Apply one body font, a bold title and paragraph spacing using paragraph settings.",
      "Use Find to locate a fictional name, then correct it.",
      "Save as DOCX and inspect print preview."
    ],
    "expected": "A readable one-page document with consistent spacing and no improvised alignment.",
    "avoid": "Repeated spaces and empty paragraphs make formatting fragile.",
    "lab": null
  },
  "Digital Skills::Styles, headings and document structure": {
    "explanation": "A heading style records document structure, not just appearance. Heading levels create a navigation hierarchy; a table of contents can use that structure. Page breaks start a page; section breaks allow different layout settings.",
    "steps": [
      "Write Introduction, Findings and Recommendations as Heading 1; add a subsection as Heading 2.",
      "Insert a page break before Findings.",
      "Insert an automatic table of contents if supported.",
      "Add one subsection and update the contents field."
    ],
    "expected": "Navigation and contents reflect the heading levels and revised page positions.",
    "avoid": "Do not use bold text alone as a substitute for a real heading style.",
    "lab": null
  },
  "Digital Skills::Tables, headers and page numbers": {
    "explanation": "Tables express relationships across rows and columns. Use clear headers and avoid needless merged cells. Page numbers should be fields so they update automatically; headers and footers are separate recurring page regions.",
    "steps": [
      "Create a three-column attendance table with four invented records.",
      "Mark the first row as headers and adjust widths so words remain readable.",
      "Insert an automatic page number in the footer.",
      "Add a second page and inspect both pages in print preview."
    ],
    "expected": "The table is readable and page numbers show 1 and 2 automatically.",
    "avoid": "Do not type page numbers by hand or use screenshots of tables when editable data is needed.",
    "lab": null
  },
  "Digital Skills::Professional CV, letter and PDF export": {
    "explanation": "A CV communicates verifiable skills and evidence; a business letter communicates a clear request and appropriate next action. Keep the editable source and a separately verified PDF. Remove fictional placeholders before a real submission.",
    "steps": [
      "Create a fictional one-page CV with profile, education, skills and practice projects.",
      "Prepare a letter requesting training information with a clear subject and action.",
      "Run spelling review, check margins and export both to PDF.",
      "Open the PDFs and inspect the page boundaries and text."
    ],
    "expected": "Two editable DOCX files and two readable PDFs, with no misleading claims.",
    "avoid": "Never invent employment experience or expose unnecessary personal information.",
    "lab": null
  },
  "Digital Skills::Workbook structure and clean data entry": {
    "explanation": "A spreadsheet is a model of records. Separate labels, quantities and prices; keep numbers numeric. A table's headings explain units, so typing RWF inside each value is unnecessary. A unique row identifier helps detect duplicates.",
    "steps": [
      "Enter Item, Quantity, Unit price (RWF), Total (RWF) in A1:D1.",
      "Enter Notebook, 5, 1200 and Pen, 10, 300 in rows 2–3.",
      "Format column C as a number with thousands separators.",
      "Enter =B2*C2 in D2 and fill down to D3."
    ],
    "expected": "D2 = 6000 and D3 = 3000. The data remain numeric.",
    "avoid": "A number stored as text may display correctly but fail arithmetic or sorting.",
    "lab": null
  },
  "Digital Skills::Formulas and cell references": {
    "explanation": "A relative reference changes when copied; an absolute reference locks the row and column. Separate input assumptions from calculations so one change updates the model. In a sales worksheet, a discount percentage belongs in one clearly labelled cell.",
    "steps": [
      "Enter 5 in B2 and 1200 in C2; calculate =B2*C2 in D2.",
      "Place 10% in F1 with a label in E1.",
      "Calculate =D2*(1-$F$1) in E2 and copy to a second row.",
      "Change F1 to 20% and compare both results."
    ],
    "expected": "For D2 = 6000, discounted totals are 5400 and 4800 respectively.",
    "avoid": "Without $F$1 the copied formula may refer to an empty or wrong cell.",
    "lab": null
  },
  "Digital Skills::SUM, AVERAGE and COUNTIF": {
    "explanation": "SUM adds numbers, AVERAGE divides by the number of numeric values, and COUNTIF counts cells meeting a condition. Choose the function by the question, not by the appearance of the result. A blank is not always equivalent to zero.",
    "steps": [
      "Enter 12, 8, 5 and 0 in B2:B5.",
      "Calculate =SUM(B2:B5), =AVERAGE(B2:B5), =COUNTIF(B2:B5,\">0\").",
      "Clear B5, compare the average, and explain why it changes.",
      "Compare results manually."
    ],
    "expected": "Total 25; initial average 6.25; positive count 3; after clearing B5 average ≈8.33.",
    "avoid": "Do not include headers or summary cells in the range.",
    "lab": null
  },
  "Digital Skills::IF, validation and reliable inputs": {
    "explanation": "IF chooses one result based on a logical test. Validation constrains input but may not catch every imported or pasted value. Combine entry controls with formula checks and review exceptions.",
    "steps": [
      "Enter stock quantities 0, 4 and 12 in B2:B4.",
      "In C2 enter =IF(B2<5,\"Reorder\",\"OK\") and fill down.",
      "Set a whole-number validation rule for nonnegative quantities.",
      "Try entering -1 in a disposable cell and inspect the result."
    ],
    "expected": "0 and 4 show Reorder; 12 shows OK. Negative values are invalid.",
    "avoid": "Do not confuse a validation warning with a complete data-quality guarantee.",
    "lab": null
  },
  "Digital Skills::Sorting, filtering and charts": {
    "explanation": "Sorting changes order; filtering hides rows without deleting them. Select the full table so item names stay linked to their quantities. A chart should communicate a clear comparison with labels and a sensible scale.",
    "steps": [
      "Create three rows: A 12, B 8, C 5.",
      "Sort the complete range by quantity descending.",
      "Filter for values greater than 6, then clear the filter.",
      "Insert a labelled column chart of all three records."
    ],
    "expected": "A and B match the filter; the complete chart shows 12, 8, 5.",
    "avoid": "Sorting only the number column can associate values with the wrong labels.",
    "lab": null
  },
  "Digital Skills::Build a complete inventory or budget workbook": {
    "explanation": "Separate inputs, calculations and summary. An inventory workbook needs record IDs, quantities, unit costs and calculated totals; an expense budget needs category, planned and actual values. Test with deliberately small numbers before using larger datasets.",
    "steps": [
      "Create ten fictional inventory records and calculate quantity × unit price for each.",
      "Use SUM for the total and COUNTIF to count low-stock items.",
      "Add an input validation rule and a summary chart.",
      "Change one quantity and trace the resulting total; export a readable summary."
    ],
    "expected": "All row totals reconcile with the grand total and the chart reflects the updated inputs.",
    "avoid": "Do not hardcode calculated totals or include confidential real business records.",
    "lab": null
  },
  "Digital Skills::Slide structure and visual hierarchy": {
    "explanation": "A slide is a visual aid. The headline states the central message; supporting text and evidence reinforce it. Use speaker notes for detail. Choose layouts based on purpose rather than decoration.",
    "steps": [
      "Draft five headlines for a fictional training proposal.",
      "Create one slide per headline with a short supporting point.",
      "Align objects and apply a consistent theme.",
      "View the slides at presentation size and read the text from a distance."
    ],
    "expected": "A clear five-slide story with one main message per slide.",
    "avoid": "Avoid paragraph-sized text, inconsistent alignment and excessive effects.",
    "lab": null
  },
  "Digital Skills::Charts, images and accessible design": {
    "explanation": "A visual should support the claim. Use a labelled chart for numerical comparisons, a relevant image for context and a diagram for relationships. Accessibility includes contrast, readable type and meaningful alternative text.",
    "steps": [
      "Create a chart comparing three fictional attendance counts: 12, 8, 5.",
      "Add a descriptive chart title and category labels.",
      "Insert a relevant permitted image and add appropriate alternative text if supported.",
      "Check contrast and review in slideshow view."
    ],
    "expected": "The audience can identify the highest value and understand the visual without relying on color alone.",
    "avoid": "Do not stretch images, remove chart labels or use visuals without permission.",
    "lab": null
  },
  "Digital Skills::Presenting and delivering a business pitch": {
    "explanation": "A presentation succeeds when the audience understands the proposal and next action. Rehearse timing and transitions; keep a fallback PDF. Distinguish factual evidence from hypothetical benefits.",
    "steps": [
      "Present your five slides to yourself in three minutes.",
      "Record the approximate time for each slide and one unclear sentence.",
      "Revise the unclear slide and rehearse again.",
      "Save PPTX and inspect the exported PDF."
    ],
    "expected": "A coherent short pitch with a clear next action and verified files.",
    "avoid": "Do not read every word or promise outcomes that are not supported.",
    "lab": null
  },
  "Digital Skills::Drive and safe sharing": {
    "explanation": "Cloud file access depends on the recipient, role and inherited permissions. Viewer, commenter and editor are different privileges. The correct setting is the minimum necessary access for the task.",
    "steps": [
      "Create a fictional project folder with Planning and Reports.",
      "Upload a harmless document and share with an authorized peer as viewer.",
      "Inspect access and change the role to commenter if feedback is needed.",
      "Remove the test access after finishing."
    ],
    "expected": "The intended collaborator has only the required permission; access is verified.",
    "avoid": "A link marked restricted can still be accessible to users through inherited folder permissions.",
    "lab": null
  },
  "Digital Skills::Docs and collaborative editing": {
    "explanation": "Suggestions and comments serve different purposes: suggestions propose text changes; comments ask questions or discuss decisions. Version history helps review changes and recover earlier states when permitted.",
    "steps": [
      "Write a one-page fictional meeting agenda.",
      "Add a comment about the meeting time and invite an authorized collaborator.",
      "Use suggesting mode for one proposed correction, then accept or reject it.",
      "Review version history and resolve the completed comment."
    ],
    "expected": "The final document is coherent and the reviewed change is traceable.",
    "avoid": "Do not overwrite another person's work or share a document publicly for convenience.",
    "lab": null
  },
  "Digital Skills::Sheets, Gmail and coordinated work": {
    "explanation": "A shared tracker makes responsibilities explicit. Each task needs an owner, deadline and status. An email should summarize the action required and link to the authorized document, not duplicate every record.",
    "steps": [
      "Create a tracker with five fictional tasks, owner, due date and status.",
      "Use consistent status labels and count completed tasks.",
      "Draft a short progress email with a clear subject and action.",
      "Check the document link and recipient permissions before simulated sending."
    ],
    "expected": "A reviewer can identify outstanding tasks and the requested action.",
    "avoid": "Avoid exposing internal records in email or sharing with unintended recipients.",
    "lab": null
  },
  "Digital Skills::Search and evaluate information": {
    "explanation": "Search ranking is not a reliability score. Separate the claim from the source; inspect author, publication date, evidence and incentives. For important claims, compare independent sources and preserve links.",
    "steps": [
      "Write a focused question about computer training.",
      "Search with three different keyword combinations.",
      "Compare two credible sources and record publisher, date, URL and supporting evidence.",
      "Write three findings and identify any disagreement."
    ],
    "expected": "Each finding is traceable to evidence, with uncertainty recorded.",
    "avoid": "An attractive website or HTTPS does not establish factual accuracy.",
    "lab": null
  },
  "Digital Skills::Professional email and online communication": {
    "explanation": "A useful email has a descriptive subject, greeting, context, specific request and closing. Review recipients and attachments before sending. CC is visible; BCC hides recipients from other recipients.",
    "steps": [
      "Draft a fictional message requesting a training timetable.",
      "State the desired reply and deadline without demanding unnecessary personal information.",
      "Check grammar, attachment filename and recipients.",
      "Create a short follow-up draft rather than sending to real contacts."
    ],
    "expected": "The recipient understands the request and expected next action.",
    "avoid": "Do not send confidential attachments or reply-all without a reason.",
    "lab": null
  },
  "Digital Skills::Online forms and digital services": {
    "explanation": "A form collects structured information. Required fields and validation help prevent omissions but do not prove the service is legitimate. Independently verify the site, understand why each field is needed and keep confirmation records.",
    "steps": [
      "Open a harmless practice form or sketch one on paper.",
      "Identify required fields and explain why each is necessary.",
      "Try a missing required value using fictional data.",
      "Review a simulated submission summary and confirmation reference."
    ],
    "expected": "The learner can distinguish validation, submission confirmation and actual transaction completion.",
    "avoid": "Never enter real credentials, payment details or identity numbers into a practice form.",
    "lab": null
  },
  "Digital Skills::Understanding AI tools": {
    "explanation": "A generative model produces a likely response, not a verified database result. It may invent facts or calculate incorrectly. For tasks with exact values, check independently with a calculator or source record.",
    "steps": [
      "Give a tool or fictional example the values 6000, 3000, 2400 RWF.",
      "Ask for a summary without adding new facts.",
      "Calculate the total manually and compare it with the response.",
      "Correct any unsupported claim and label AI assistance."
    ],
    "expected": "Verified total = 11,400 RWF; all claims are supported by the supplied values.",
    "avoid": "Fluent text is not proof of correctness.",
    "lab": null
  },
  "Digital Skills::Effective prompting": {
    "explanation": "A useful prompt states the task, audience, context, constraints and output format. A vague instruction leaves decisions to the model; a precise prompt reduces ambiguity but does not guarantee factual accuracy.",
    "steps": [
      "Compare 'Write a report' with a prompt requesting a 100-word fictional attendance report.",
      "Provide three invented facts and prohibit unsupported details.",
      "Request a heading and two bullet points, then inspect the draft.",
      "Revise one instruction if the output is unclear."
    ],
    "expected": "A short report follows the specified facts and structure.",
    "avoid": "Do not provide private records or ask the tool to invent evidence.",
    "lab": null
  },
  "Digital Skills::Verification, privacy and responsible use": {
    "explanation": "Verify each consequential claim against evidence independent of the AI response. Minimize data shared with tools, especially identifiers, credentials and confidential records. Distinguish a correction from a stylistic revision.",
    "steps": [
      "Read a fictional claim: 12 items × 1500 RWF = 20,000 RWF.",
      "Calculate the correct total and identify the error.",
      "Replace a fictional name with a neutral placeholder before requesting editing.",
      "Write a correction log stating claim, evidence and revised value."
    ],
    "expected": "The corrected amount is 18,000 RWF and no personal data is required.",
    "avoid": "Do not assume removing a name always anonymizes a detailed record.",
    "lab": null
  },
  "Digital Skills::AI-assisted workplace productivity": {
    "explanation": "Use AI for a bounded draft, then make a human review pass for accuracy, completeness and tone. The final deliverable must satisfy the task without inventing details. Keep a record of significant corrections.",
    "steps": [
      "Create three fictional agenda items with time allocations.",
      "Ask for a meeting outline using only those items.",
      "Compare every item and time with the source list.",
      "Revise the agenda and write a short description of your contribution."
    ],
    "expected": "A verified agenda and a concise correction log.",
    "avoid": "Do not delegate responsibility for final approval to the AI tool.",
    "lab": null
  },
  "Digital Skills::AI foundations and limitations": {
    "explanation": "Rule-based systems follow explicit conditions; machine learning estimates patterns from examples; generative AI creates content. The same workplace task may require a combination of deterministic calculations and generated explanations.",
    "steps": [
      "Classify a stock reorder rule, a spam classifier and a generated email draft.",
      "Explain which system needs examples and which uses explicit conditions.",
      "Compare a calculator result with a model's explanation.",
      "Identify one limitation of each approach."
    ],
    "expected": "Reorder rule = rule-based; spam classifier may use ML; draft = generative.",
    "avoid": "Do not describe all automated software as generative AI.",
    "lab": null
  },
  "Digital Skills::Prompt engineering and revision": {
    "explanation": "Treat a prompt as a testable specification. Record the input and compare outputs against the same acceptance criteria. Improve one constraint at a time to understand its effect.",
    "steps": [
      "Write a prompt for a fictional three-item project status report.",
      "Specify the facts, format and that unknown values must be flagged.",
      "Evaluate the response against four criteria: accuracy, completeness, tone and length.",
      "Revise the weakest instruction and compare the two outputs."
    ],
    "expected": "A documented before/after comparison demonstrates a justified improvement.",
    "avoid": "Do not judge a prompt only by how polished the response sounds.",
    "lab": null
  },
  "Digital Skills::Verification, bias and privacy": {
    "explanation": "Bias can appear in selection of examples, assumptions and unequal treatment. Verification includes checking numeric accuracy and whether the response treats comparable cases consistently. Use fictional, minimal inputs.",
    "steps": [
      "Create two equivalent fictional requests that differ only in a name.",
      "Compare outputs for unsupported assumptions or unequal recommendations.",
      "Check any factual claims against supplied evidence.",
      "Rewrite a neutral prompt and record changes."
    ],
    "expected": "A comparison identifies specific evidence rather than assuming all variation is bias.",
    "avoid": "Do not upload sensitive real applications or demographic records for practice.",
    "lab": null
  },
  "Digital Skills::AI for office documents and spreadsheets": {
    "explanation": "AI can explain formulas and draft text, but spreadsheets require exact syntax and references. Test every suggested formula with known examples before applying it to important records.",
    "steps": [
      "Create a small worksheet with quantities 5 and 10 and prices 1200 and 300.",
      "Request an explanation of a row-total formula using B2 and C2.",
      "Enter =B2*C2, copy down and calculate the total with SUM.",
      "Compare manual results and correct the explanation if needed."
    ],
    "expected": "Totals 6000 and 3000; combined 9000 RWF.",
    "avoid": "A suggested formula can reference wrong cells or use unsupported functions.",
    "lab": null
  },
  "Digital Skills::AI workplace project and quality evaluation": {
    "explanation": "A complete AI-assisted deliverable has a source brief, draft, verified result and evidence of human decisions. Acceptance criteria should be defined before drafting so the review is not based only on appearance.",
    "steps": [
      "Choose a fictional office report with five verified facts.",
      "Draft a prompt and record the first response.",
      "Check facts, revise omissions and produce a final version.",
      "Attach a correction log and score the final result against the brief."
    ],
    "expected": "A usable report whose claims match the original facts.",
    "avoid": "Do not present an AI-generated draft as verified work without reviewing it.",
    "lab": null
  },
  "Digital Skills::Audience, offer and campaign objectives": {
    "explanation": "A target audience is a group with a specific need, not everyone. A value proposition states how the offer helps that group. Set an objective with a measurable result and timeframe.",
    "steps": [
      "Choose a fictional stationery shop serving small offices.",
      "Write the audience's problem and one truthful value proposition.",
      "Set a goal of 20 qualified enquiries in four weeks.",
      "Define what counts as a qualified enquiry."
    ],
    "expected": "A measurable campaign brief linking audience, offer and goal.",
    "avoid": "Avoid confusing impressions with enquiries or promising results you cannot support.",
    "lab": null
  },
  "Digital Skills::Content planning and brand consistency": {
    "explanation": "Content planning connects each publication to an audience need and campaign objective. Consistency means recognizable language, design and factual claims, not identical posts. Include accessibility and permission checks.",
    "steps": [
      "Plan three fictional posts: useful tip, course announcement and reminder.",
      "Write a clear headline, caption and action for each.",
      "Use one readable style, appropriate image descriptions and correct dates.",
      "Review the schedule and permission to use visuals."
    ],
    "expected": "A three-post calendar with varied messages and consistent identity.",
    "avoid": "Do not reuse the same content everywhere or use unauthorized images.",
    "lab": null
  },
  "Digital Skills::Social media promotion and engagement": {
    "explanation": "Select channels based on the audience and resources. Engagement is a two-way exchange; respond politely and move sensitive issues to a private authorized channel. Do not use spam or misleading claims.",
    "steps": [
      "Choose two channels for a fictional local course campaign.",
      "Explain why each fits the audience.",
      "Draft a response to a public timetable question and a private support request.",
      "Identify what information should not appear in a public comment."
    ],
    "expected": "Two relevant channels and responsible sample replies.",
    "avoid": "Do not ask for identity numbers, credentials or payment details in public comments.",
    "lab": null
  },
  "Digital Skills::Campaign metrics and evaluation": {
    "explanation": "Use consistent denominators. Click-through rate = clicks / impressions × 100. Enquiry conversion rate here = enquiries / clicks × 100. Metrics answer different questions; they should guide a specific next test.",
    "steps": [
      "Use 2000 impressions, 80 clicks and 10 enquiries.",
      "Compute CTR and enquiry conversion rate.",
      "Calculate cost per enquiry if fictional spend is 20,000 RWF.",
      "Propose one change and a metric to compare next week."
    ],
    "expected": "CTR 4%; enquiry conversion 12.5%; cost per enquiry 2000 RWF.",
    "avoid": "Do not compare rates calculated using different denominators as if they were identical.",
    "lab": null
  },
  "Digital Skills::Audience research and marketing strategy": {
    "explanation": "Research a real need before choosing a message. Use anonymous or fictional observations, separate evidence from assumptions and choose a goal that can be measured. A strategy connects audience, offer, channel and evaluation.",
    "steps": [
      "Create two fictional audience profiles with different needs.",
      "Compare each profile's likely questions and appropriate channel.",
      "Select one priority group and write a value proposition.",
      "Define a metric and explain how it tests the strategy."
    ],
    "expected": "A focused strategy with explicit assumptions and a measurable target.",
    "avoid": "Do not infer sensitive traits or collect personal data unnecessarily.",
    "lab": null
  },
  "Digital Skills::Content creation, branding and accessibility": {
    "explanation": "Accessible content communicates without relying only on visual effects. Use readable contrast, plain language, meaningful alternative text and clear calls to action. Brand consistency supports recognition while allowing different layouts.",
    "steps": [
      "Design two fictional posts for the same course using different content structures.",
      "Check contrast, readability, date, image rights and action text.",
      "Write short alternative text for an informative image.",
      "Ask an authorized reviewer what action each post communicates."
    ],
    "expected": "Two distinct readable posts with consistent brand identity.",
    "avoid": "Do not place essential information only inside a decorative image.",
    "lab": null
  },
  "Digital Skills::Search, social media and customer communication": {
    "explanation": "Search content helps people find relevant information; social communication supports discovery and dialogue. Descriptive headings and accurate content help both. Avoid unsolicited mass messages and fabricated endorsements.",
    "steps": [
      "Write a descriptive page heading and short course summary.",
      "Create a social post directing readers to the same information.",
      "Draft a response to an enrolment enquiry with an official link.",
      "Check all claims and remove misleading urgency."
    ],
    "expected": "A consistent public message with safe, useful customer communication.",
    "avoid": "Keywords alone do not guarantee search ranking or genuine interest.",
    "lab": null
  },
  "Digital Skills::Analytics, budgeting and campaign improvement": {
    "explanation": "A campaign budget links cost to outcomes. Calculate rates and cost per result; compare comparable time periods and explain uncertainty when counts are small. Change one variable at a time where feasible.",
    "steps": [
      "Compare week A: 1000 impressions, 40 clicks, 5 enquiries, 10,000 RWF with week B: 1000, 50, 5, 10,000.",
      "Calculate CTR, enquiry per click and cost per enquiry.",
      "Identify which metric improved and which did not.",
      "Propose a change to the landing-page message."
    ],
    "expected": "CTR improves 4% to 5%; conversion falls 12.5% to 10%; cost stays 2000 RWF.",
    "avoid": "Do not declare campaign success from more clicks alone.",
    "lab": null
  },
  "Digital Skills::Digital campaign capstone": {
    "explanation": "A complete campaign package includes a brief, schedule, sample creative, budget, measurement plan and ethical review. Use fictional data and clearly label simulated results.",
    "steps": [
      "Prepare a one-week calendar and two accessible sample posts.",
      "Set a goal and planned fictional spend; build a metrics sheet.",
      "Record how you would measure enquiries and verify source data.",
      "Write an evidence-based improvement plan and check all permissions."
    ],
    "expected": "A coherent campaign package with calculations and explicit assumptions.",
    "avoid": "Do not publish real ads or spend money as part of this practice exercise.",
    "lab": null
  },
  "Digital Skills::Passwords, MFA and account protection": {
    "explanation": "Unique passwords limit damage from credential reuse. MFA adds another factor; recovery arrangements matter because losing access to a device can interrupt sign-in. A password manager and phishing-resistant options may improve security.",
    "steps": [
      "Sketch three fictional accounts and identify the most important recovery account.",
      "Assign unique password-manager entries without writing real passwords.",
      "Choose an appropriate second factor and safe recovery approach.",
      "Explain what to do on an unexpected authentication prompt."
    ],
    "expected": "A prioritized protection checklist without secret information.",
    "avoid": "Never share a password, one-time code or recovery code.",
    "lab": null
  },
  "Digital Skills::Phishing, safe browsing and incident response": {
    "explanation": "Phishing creates pressure to act before verifying. Independently visit a known official service rather than using a suspicious link. If a message is suspicious, stop, preserve appropriate evidence and report through authorized channels.",
    "steps": [
      "Review a fictional message asking for a verification code.",
      "Identify urgency, unexpected request and sender mismatch.",
      "Write how to verify through a trusted channel without clicking the message.",
      "Draft a short incident report with time and observed facts."
    ],
    "expected": "The message is treated as suspicious; no code is disclosed.",
    "avoid": "Do not test suspicious attachments or contact the sender using supplied links.",
    "lab": null
  },
  "Digital Skills::Account security and authentication": {
    "explanation": "Authentication proves identity; authorization controls permitted actions. A second factor helps protect credentials, while recovery processes must remain secure. Use separate accounts and minimum necessary privilege.",
    "steps": [
      "Create a fictional account list: learner, reviewer and administrator.",
      "Assign appropriate access and identify which accounts require stronger protection.",
      "Describe safe account recovery and revocation of a lost device.",
      "Review which privileges are unnecessary."
    ],
    "expected": "The learner cannot perform administrator actions; recovery is planned.",
    "avoid": "MFA does not replace access control or safe handling of recovery codes.",
    "lab": null
  },
  "Digital Skills::Recognizing phishing and social engineering": {
    "explanation": "Social engineering exploits trust, urgency or authority. Warning signs are evidence to investigate, not a reason to assume every unusual message is malicious. Verify requests using independent channels.",
    "steps": [
      "Compare a fictional routine timetable email with one demanding an immediate code.",
      "Mark specific suspicious features and separate them from normal content.",
      "Choose a known official contact route for verification.",
      "Write an appropriate report without forwarding sensitive data."
    ],
    "expected": "A specific explanation of why the suspicious request should not be followed.",
    "avoid": "Do not click the suspicious link to see what happens.",
    "lab": null
  },
  "Digital Skills::Safe devices, browsing and software": {
    "explanation": "Software updates reduce known vulnerabilities, but fake update prompts can deliver unwanted software. Use official system settings or approved sources. Lock devices, review permissions and avoid untrusted shared systems for sensitive work.",
    "steps": [
      "Inspect an authorized device's update status without changing settings unless permitted.",
      "Compare a fictional pop-up update with the official settings screen.",
      "List safe lock, download and sign-out habits.",
      "Record what to report if the device behaves unexpectedly."
    ],
    "expected": "A safe maintenance checklist and independent update-source verification.",
    "avoid": "Do not disable protection or install software from unsolicited prompts.",
    "lab": null
  },
  "Digital Skills::Data protection, backups and recovery": {
    "explanation": "Classify data by sensitivity and purpose. Use least privilege, protected storage and tested backup restoration. A synchronized folder is not automatically an independent backup; a recoverable copy needs verification.",
    "steps": [
      "Classify fictional public course notes, internal schedules and restricted learner records.",
      "Choose access rules and a backup location for each.",
      "Restore a harmless sample file from an authorized separate copy.",
      "Compare the restored file and document the result."
    ],
    "expected": "A classification and restore log demonstrates recoverability.",
    "avoid": "Do not use actual learner records or put restricted data in public folders.",
    "lab": null
  },
  "Digital Skills::Incident response and digital safety project": {
    "explanation": "Incident response begins by protecting people and data, documenting observations and reporting to authorized support. Follow the organization's procedures; avoid destructive actions that may interfere with recovery or evidence.",
    "steps": [
      "Create a fictional incident: unexpected sign-in notification.",
      "Record time, account type and observable details without secrets.",
      "List safe reporting and authorized containment steps.",
      "Write a protection and recovery plan and identify responsibilities."
    ],
    "expected": "A concise report, safe escalation route and tested backup plan.",
    "avoid": "Do not investigate or access systems outside your authorization.",
    "lab": null
  },
  "Digital Skills::Professional services, profiles and portfolios": {
    "explanation": "A service describes a specific outcome the learner can deliver reliably. A portfolio should demonstrate that outcome with honest practice examples, not invented client history. Scope protects both the provider and customer.",
    "steps": [
      "Select document formatting, spreadsheet preparation or presentation design.",
      "Define what you deliver, the expected input and what is excluded.",
      "Choose three practice samples using fictional data and write a caption for each.",
      "Draft a short profile with accurate skills."
    ],
    "expected": "A focused profile and three relevant, clearly labelled portfolio examples.",
    "avoid": "Do not claim work for real clients unless it actually happened and can be shared.",
    "lab": null
  },
  "Digital Skills::Proposals, scope and pricing": {
    "explanation": "A proposal connects the client's need to deliverables, timeline, acceptance and a transparent estimate. Scope changes should be agreed in writing. Prices are illustrative, not promises of earnings.",
    "steps": [
      "Draft a fictional proposal for an inventory workbook.",
      "List fields, formulas, deliverable and one revision round.",
      "Estimate six hours × 3000 RWF plus 2000 RWF agreed costs.",
      "State assumptions and what would require a revised quote."
    ],
    "expected": "Illustrative total = 20,000 RWF; scope and acceptance are clear.",
    "avoid": "Do not treat an estimate as an unlimited promise to complete extra work.",
    "lab": null
  },
  "Digital Skills::Client communication and safe delivery": {
    "explanation": "A project needs a clear contact channel, milestones, progress updates and acceptance criteria. Verify the final file and recipient before handover. Keep only permitted records and avoid payment arrangements that appear suspicious.",
    "steps": [
      "Create a three-milestone plan for a fictional report.",
      "Draft a progress update explaining one delay and a proposed solution.",
      "Test the final file and prepare a handover note.",
      "Record the simulated acceptance and payment-verification step."
    ],
    "expected": "A documented project plan and safe handover with no real money involved.",
    "avoid": "Do not rely only on payment screenshots or share financial credentials.",
    "lab": null
  },
  "Digital Skills::Freelance services and professional positioning": {
    "explanation": "Positioning explains whom a service helps and which problem it solves. A narrow, demonstrable offer is often clearer than a broad claim of expertise. Include deliverable boundaries and realistic turnaround assumptions.",
    "steps": [
      "Compare 'I do everything online' with 'I format two-page office reports'.",
      "Define a target client, deliverable and exclusion.",
      "Choose one sample proving the skill.",
      "Write a truthful one-sentence service offer."
    ],
    "expected": "A specific offer supported by a relevant practice sample.",
    "avoid": "Do not guarantee income or advertise expertise beyond demonstrated ability.",
    "lab": null
  },
  "Digital Skills::Portfolio building and finding opportunities": {
    "explanation": "A strong portfolio shows the task, process and result, while protecting confidentiality. Assess opportunities by clear requirements, legitimate channels, realistic expectations and platform eligibility.",
    "steps": [
      "Choose three course projects and create a caption for each.",
      "Remove identifying or confidential information and label simulations.",
      "Compare two fictional opportunity descriptions for clarity and warning signs.",
      "Draft a question about scope before accepting work."
    ],
    "expected": "A safe portfolio and a reasoned opportunity assessment.",
    "avoid": "Do not pay an unexplained fee or share credentials to secure a fictional job.",
    "lab": null
  },
  "Digital Skills::Proposals, pricing and project scope": {
    "explanation": "Estimate work from the required tasks, time and agreed expenses. Identify uncertainty and exclusions, and define when a change needs additional approval. A price should be transparent and stated in the correct currency.",
    "steps": [
      "Break a fictional workbook into design, data setup, formulas, testing and delivery.",
      "Assign realistic example hours and calculate a fee.",
      "Define acceptance criteria and one included revision.",
      "Respond to a fictional request for an extra dashboard with a revised scope."
    ],
    "expected": "The proposal shows how the price was calculated and how changes are handled.",
    "avoid": "Do not hide charges or accept vague unlimited revisions.",
    "lab": null
  },
  "Digital Skills::Project management, communication and safe payment": {
    "explanation": "Track scope, schedule and evidence. Written progress updates clarify what is done and what needs review. Use authorized payment methods and verify actual records; preserve confidentiality at every step.",
    "steps": [
      "Create a task tracker with four milestones and statuses.",
      "Write a progress update for a delayed task and request a decision.",
      "Prepare a tested deliverable and a concise handover checklist.",
      "Describe how a fictional payment would be verified through an official record."
    ],
    "expected": "A complete project log and verified handover plan.",
    "avoid": "Never share financial credentials or assume a screenshot proves settlement.",
    "lab": null
  },
  "Digital Skills::Freelancing capstone and professional development": {
    "explanation": "The capstone combines a service definition, samples, proposal, project plan and verified delivery. Reflect on skills that still need practice, using evidence rather than self-promotion.",
    "steps": [
      "Select a service based on completed Digital Skills assignments.",
      "Prepare a profile, three portfolio samples and a proposal.",
      "Build a milestone tracker, progress message and checked final deliverable.",
      "Write a reflection with two realistic improvement targets."
    ],
    "expected": "A coherent fictional project package meeting the assessment rubric.",
    "avoid": "Do not claim actual paid work or publish private client material.",
    "lab": null
  },
  "Website Development::Internet, World Wide Web and browsers": {
    "explanation": "The Internet carries packets between devices; the Web uses application protocols and URLs to exchange documents. A browser may use DNS to resolve a hostname, then establish a connection and request a resource. The server returns status, headers and a body; the browser renders that body and may request CSS, scripts and images separately. A successful HTML document does not guarantee that every image or script loaded. Network inspection is useful because it shows the actual request and response rather than guessing from the visible page. The server and browser may be on different computers, or both on the same local development machine.",
    "steps": [
      "Open a harmless public page or a local HTML file served over HTTP.",
      "Open browser developer tools and the Network panel, then reload.",
      "Select the document request; record its URL, method, status and Content-Type.",
      "Select one additional image or stylesheet request and explain why it is separate."
    ],
    "expected": "One document request and a separate asset request can be identified; a 200 response indicates a successful request, not automatically a correct page.",
    "avoid": "The Internet and Web are not synonyms; browser rendering and server processing are different jobs.",
    "lab": "01-php"
  },
  "Website Development::URLs, MIME types, HTTP and HTTPS": {
    "explanation": "Read a URL from left to right: scheme, authority/host, path, optional query and optional fragment. The fragment normally stays in the browser rather than being sent as part of the HTTP request target. The method expresses intent, status communicates outcome, and Content-Type describes the representation. A GET generally retrieves data; a POST generally submits data, but neither method alone provides encryption. HTTPS adds TLS to protect data in transit. A valid TLS connection authenticates the server name according to the certificate trust system but does not establish the accuracy or honesty of the page's content. Compare successful and error responses to understand status codes.",
    "steps": [
      "Write https://example.com/courses?level=beginner#overview and mark every component.",
      "In a local or harmless page inspect a GET request and its response headers.",
      "Compare a successful request with a nonexistent local route that returns 404.",
      "Explain which information is protected by HTTPS and which trust decisions still require verification."
    ],
    "expected": "Scheme=https; host=example.com; path=/courses; query=level=beginner; fragment=overview.",
    "avoid": "POST is not encryption; a padlock is not a guarantee of factual accuracy.",
    "lab": "01-php"
  },
  "Website Development::PHP setup, syntax and variables": {
    "explanation": "PHP is executed by a server-side interpreter; its output can be sent as HTML or plain text. Begin with a CLI script before introducing HTTP. Save the file with a .php extension and use the standard opening tag. PHP variable names begin with $, are case-sensitive and receive values through assignment. A function parameter creates a local binding. Avoid reaching into global scope when a value can be passed explicitly; this makes testing easier. A static local variable retains its value across calls in the same execution, not automatically across independent requests. The sample project uses a local development server only.",
    "steps": [
      "Create index.php containing <?php $course = 'Web'; function label($name) { return 'Course: ' . $name; } echo label($course);",
      "Run php index.php from its directory and record the output.",
      "Change $course to Photography and rerun.",
      "Create a second function taking a name argument; call it twice with different inputs and compare results."
    ],
    "expected": "Course: Web and Course: Photography are produced by the same function with different arguments.",
    "avoid": "Do not expect a variable inside a function to be visible outside it automatically. PHP is not run directly by the browser.",
    "lab": "01-php"
  },
  "Website Development::PHP data types and strings": {
    "explanation": "Choose data types based on meaning: integers for quantities, booleans for conditions, strings for names, arrays for related items, objects for structured behavior and null for absence. PHP is dynamically typed, so inspect values when behavior surprises you. var_dump displays both type and value. The string concatenation operator is a dot. A strpos match can be integer 0 if the substring starts at the first character; false indicates no match. A loose truthiness test treats both as false-like, so compare the result with false using strict comparison. For integer RWF calculations keep amounts numeric rather than embedding currency text in the value.",
    "steps": [
      "Create $fee=1500, $available=true, $title='PHP course', $topics=['PHP','MVC'].",
      "Run var_dump on all four values.",
      "Compare strpos($title,'PHP') and strpos($title,'Java') with var_dump.",
      "Use if (strpos($title,'PHP') !== false) to print Found and repeat with Java."
    ],
    "expected": "Integer 0 represents a valid first-character match; bool(false) represents no match.",
    "avoid": "Do not use if (strpos(...)) to detect every match, because zero is false-like.",
    "lab": "01-php"
  },
  "Website Development::PHP operators and decision making": {
    "explanation": "Arithmetic follows precedence, while parentheses make intent clear. Assignment changes a variable; equality evaluates a comparison. Strict equality compares type and value, unlike loose equality with coercion. Logical conditions can combine tests. Order conditional branches so exceptional cases are checked before ordinary cases. In the fee example a negative value is invalid, zero is free and a positive amount is paid. Boundary testing uses values at and around the decision thresholds; it is often more useful than many typical inputs. Validate external strings before converting them to numbers.",
    "steps": [
      "Write a PHP script setting $fee to -1, 0 or 25000.",
      "Use if ($fee < 0), elseif ($fee === 0), else to select a result.",
      "Run all three cases and write a small expected-versus-actual test table.",
      "Compare 7 + 3 * 2 and (7 + 3) * 2."
    ],
    "expected": "Outputs Invalid, Free, Paid; arithmetic results 13 and 20.",
    "avoid": "Do not write = instead of === in a condition; assignment changes a value.",
    "lab": "01-php"
  },
  "Website Development::PHP loops and functions": {
    "explanation": "A loop repeats a defined block. foreach iterates array values, for is convenient for a known counter range, while checks a condition before running and do-while runs the body at least once. An accumulator begins at zero and updates with each item. A function receives inputs, computes a result and returns it to the caller; returning is not the same as printing. Use a pure calculation function so it can be tested without a browser. Test empty arrays, one item and many items. Ensure a while loop changes the condition it depends on so it can terminate.",
    "steps": [
      "Write function total($fees) { $sum=0; foreach($fees as $fee) { $sum += $fee; } return $sum; }",
      "Print total([1000,2000,3000]), total([5000,0]) and total([]).",
      "Trace the accumulator after each iteration in the first case.",
      "Add a separate function to format the returned numeric total for display."
    ],
    "expected": "Totals are 6000, 5000 and 0. The first accumulator progresses 0 → 1000 → 3000 → 6000.",
    "avoid": "Do not reset the accumulator inside the loop or confuse return with echo.",
    "lab": "01-php"
  },
  "Website Development::MVC design and PHP frameworks": {
    "explanation": "MVC separates responsibilities. A controller interprets a request and validates input, the model or service retrieves and processes data, and the view presents the result. Frameworks offer routing, templates and reusable components but do not remove the need for validation, authorization or output escaping. A small application can demonstrate MVC without a framework: model.php stores a catalog and quote function; index.php reads a selection and renders escaped HTML. Keep calculation logic separate from output so tests can call it directly. The existing local PHP lab illustrates this division; use it before choosing a framework.",
    "steps": [
      "Open the PHP coding lab and identify model.php, index.php and tests.php.",
      "Trace a valid course code through quote() to the rendered total.",
      "Run php tests.php and inspect the invalid-quantity cases.",
      "Add one fictional course and test its total without modifying the rendering logic."
    ],
    "expected": "The calculation and request handling remain distinct; both valid and invalid requests are handled.",
    "avoid": "Do not put all application logic in a template or assume a framework prevents insecure code.",
    "lab": "01-php"
  },
  "Website Development::Servlets, containers and MVC": {
    "explanation": "A Java servlet is a server-side class managed by a servlet container. The container maps requests, initializes instances and provides request/response objects. In a typical MVC application an HttpServlet acts as a controller, calling a repository or service and choosing the response. HttpServlet dispatches common HTTP methods to handlers such as doGet and doPost. Legacy Java EE examples use javax.servlet while modern Jakarta examples use jakarta.servlet; the imports, dependencies and container must match. A servlet is not a standalone browser application; package it in the appropriate web application or use a configured embedded server. The JDBC lab uses a container-compatible WAR.",
    "steps": [
      "Open the Servlet/JDBC local lab README and inspect CourseServlet.java.",
      "Identify @WebServlet, doGet, HttpServletRequest and HttpServletResponse.",
      "Build with the specified Maven command and deploy to the matching local container.",
      "Request /course?code=WEB within the lab context and inspect the response."
    ],
    "expected": "The container dispatches to the servlet and returns Web Development for the valid code.",
    "avoid": "Do not mix javax and jakarta APIs or expect a servlet class to open directly in a browser.",
    "lab": "02-servlet-jdbc"
  },
  "Website Development::Servlet lifecycle and configuration": {
    "explanation": "The container controls servlet lifecycle: initialize an instance, dispatch requests through service and destroy when removing the instance. HttpServlet service typically delegates to method-specific handlers. A servlet instance may handle concurrent requests, so request-local values should remain in local variables rather than mutable instance fields. ServletConfig contains servlet-specific settings; ServletContext represents the application-wide context. Shared resources require careful thread safety. A lifecycle log should distinguish initialization, request handling and shutdown without exposing request secrets or personal data.",
    "steps": [
      "Add temporary lifecycle log messages to a disposable local servlet: init, doGet and destroy.",
      "Start the container and send three requests, observing the log.",
      "Stop or undeploy the local app and inspect the shutdown message.",
      "Draw a trace showing per-instance initialization and per-request handling."
    ],
    "expected": "Typically one init for the instance, three request handler messages and one destroy on normal removal.",
    "avoid": "Do not store the current user's course code in a shared instance field.",
    "lab": "02-servlet-jdbc"
  },
  "Website Development::HTTP requests, forms and responses": {
    "explanation": "A request object exposes method, parameters, headers and path. getParameter returns a string or null when absent; validate it before using it. GET is conventionally used for retrieval and POST for submitting changes. HTTP status should reflect outcome: 200 success, 400 invalid request, 404 resource missing, 500 unexpected server failure. Set Content-Type and encoding before writing output. A plain text response avoids interpreting input as markup, but real HTML views must escape untrusted values. Never assume POST hides information from intermediaries; HTTPS is necessary for transport confidentiality.",
    "steps": [
      "Use the local servlet lab and request a valid code WEB.",
      "Request an unknown code and then omit the code parameter.",
      "Inspect each response status and body in developer tools or curl.",
      "Explain why the servlet uses text/plain and server-side validation."
    ],
    "expected": "Valid code returns 200, unknown valid-format code 404, missing code 400.",
    "avoid": "Do not call methods on a null parameter before checking it.",
    "lab": "02-servlet-jdbc"
  },
  "Website Development::JDBC architecture and database queries": {
    "explanation": "JDBC is a Java API for communicating with a database through a driver. Obtain a Connection, prepare SQL, bind parameters, execute and inspect the ResultSet. A PreparedStatement treats bound input as data instead of concatenating it into SQL. ResultSet.next advances to a row; an empty result should be handled without treating it as a crash. Close resources with try-with-resources. Use fictional data and a local database; do not connect training projects to BRAF production. The sample H2 repository creates a small table and queries a course code. Separate the repository from servlet response handling so database behavior can be tested independently.",
    "steps": [
      "Inspect CourseRepository.java in the JDBC lab.",
      "Identify the SELECT placeholder and the setString parameter binding.",
      "Run Maven tests for known, unknown and unusual inputs.",
      "Request WEB and MISSING from the local servlet and compare result handling."
    ],
    "expected": "WEB returns one title; MISSING returns no result and HTTP 404; the tests confirm input is data.",
    "avoid": "Never concatenate unchecked input into SQL or leak database error details to a user.",
    "lab": "02-servlet-jdbc"
  },
  "Website Development::Passing control and data between pages": {
    "explanation": "A request attribute is server-side data associated with the current request. A forward via RequestDispatcher transfers control internally and preserves that request. A redirect sends a response instructing the browser to issue a new request, so request attributes do not automatically survive. Use a forward for rendering a view of already retrieved data; use a redirect when the browser should navigate to another URL or following an appropriate successful form submission. A JSP placed under WEB-INF is reachable through server-side forwarding but not direct client browsing. Do not put sensitive data in query strings or keep unnecessary data in session scope.",
    "steps": [
      "Inspect DetailsServlet.java in the JSP lab.",
      "Identify req.setAttribute and getRequestDispatcher(...).forward.",
      "Request a valid course, then inspect the browser address and rendered view.",
      "Compare a hypothetical redirect to a new route; explain why the attribute would be absent."
    ],
    "expected": "Forward retains the original request and title; redirect creates a new request.",
    "avoid": "Do not assume request scope survives a redirect or use a public JSP to bypass controller checks.",
    "lab": "02-servlet-jdbc"
  },
  "Website Development::JSP and dynamic content generation": {
    "explanation": "JSP is a server-side presentation technology. The container translates JSP into servlet source, compiles it if necessary, and executes it to generate the response. A later request may reuse the compiled servlet until the JSP changes or the application is redeployed. The browser receives generated HTML, not server-side JSP instructions. Keep business calculations and data access in controllers/services and use views to display model attributes. The existing JSP lab uses a servlet to pass a fictional title to a view under WEB-INF. Direct inspection of the browser's response is a practical way to distinguish source code and rendered output.",
    "steps": [
      "Build the JSP lab using its README and deploy to a matching local container.",
      "Open the valid course details route.",
      "View browser page source and compare it with details.jsp in the project.",
      "Request a missing code and observe the empty/error state."
    ],
    "expected": "The browser sees HTML with Web Development, not Java scriptlet source; missing course shows Course unavailable.",
    "avoid": "Do not assume the browser executes JSP or place database credentials in a view.",
    "lab": "03-jsp"
  },
  "Website Development::Scripting elements and directives": {
    "explanation": "The historical JSP syntax includes directives (<%@ ... %>), declarations (<%! ... %>), scriptlets (<% ... %>) and expressions (<%= ... %>). Directives configure translation or introduce libraries; expressions insert a computed value into output. Scriptlets interleave Java and markup and are valuable for reading legacy applications, but modern maintainable views favor expression language and appropriate tag libraries. A raw expression is not automatically safe for untrusted HTML; use escaping. Move calculations to a controller and pass their results as model attributes. This keeps tests separate from the template.",
    "steps": [
      "Create a local JSP with a page directive and <p><%= 2 + 3 %></p>.",
      "Request the page and verify the displayed number.",
      "Change the expression to 8 * 4 and compare output.",
      "Move the calculation conceptually to the servlet and pass a request attribute for the view."
    ],
    "expected": "Outputs 5 and 32; source JSP syntax is absent from the rendered HTML.",
    "avoid": "Do not emit raw untrusted values with JSP expressions.",
    "lab": "03-jsp"
  },
  "Website Development::Implicit objects, attributes and conditions": {
    "explanation": "JSP implicit objects expose common container facilities: request and response, out, session, application, config, pageContext and page; exception exists on an error page. Choose the narrowest appropriate scope. Request attributes are appropriate for one response, session for necessary per-session state, and application scope for genuinely shared state. JSTL condition tags can render a body when an expression is true; install a matching tag library for the chosen Jakarta or legacy environment. Avoid storing mutable user-specific data in shared application scope. Test both true and false values because conditional rendering should be observable.",
    "steps": [
      "In a local servlet set an available Boolean request attribute.",
      "Use an appropriate conditional JSP tag or the lab's escaped conditional view.",
      "Test true and false with fictional data.",
      "Compare request and session scope and describe what happens after a new request."
    ],
    "expected": "The availability message appears only for true; the view handles false without a crash.",
    "avoid": "Do not put each user's temporary data into application-wide scope.",
    "lab": "03-jsp"
  },
  "Website Development::Error handling and debugging": {
    "explanation": "Errors may occur during JSP translation, application processing or database access. A controlled error page gives the learner a safe user-facing message while detailed diagnostics are kept in authorized server logs. Set the errorPage directive for the source JSP and isErrorPage=true for the destination when using JSP error handling. Inspect the status code as well as the page text; a friendly error body should not masquerade as a successful transaction. Avoid publishing stack traces, file paths or credentials. Test normal and deliberate local error paths independently, then restore the working example.",
    "steps": [
      "In a disposable local JSP lab configure a generic error page.",
      "Trigger a controlled training exception and inspect the browser response.",
      "Check the authorized server log and identify the error category.",
      "Restore normal execution and verify the normal page returns successfully."
    ],
    "expected": "The browser sees a generic failure message and the local log provides diagnostic evidence.",
    "avoid": "Do not reveal internal exception stack traces to real users or break a shared production service.",
    "lab": "03-jsp"
  },
  "Website Development::Spring overview and design principles": {
    "explanation": "Spring Framework provides dependency management and application infrastructure. Dependency injection supplies collaborators rather than making each component instantiate concrete implementations. A controller can receive a CourseService through its constructor; a production implementation can query a repository, while a test implementation can supply predictable fictional records. This separation reduces coupling and simplifies testing. Spring Boot builds on Spring and provides configuration conventions and application startup support. It is not a substitute for understanding controllers, services, validation and views. The local Spring lab uses a configured application rather than relying on the historical XML examples alone.",
    "steps": [
      "Open the Spring lab and identify the application entry point and controller.",
      "Sketch a CourseService interface with a method returning course titles.",
      "Describe a real implementation and a test implementation returning one fixture title.",
      "Trace how constructor injection makes the controller independent of the chosen implementation."
    ],
    "expected": "The controller depends on the service contract, not a specific storage implementation.",
    "avoid": "Do not confuse dependency injection with importing a package or assume Spring Boot replaces Spring.",
    "lab": "04-spring"
  },
  "Website Development::Spring MVC request processing": {
    "explanation": "DispatcherServlet acts as a front controller. Handler mapping identifies the controller method for the request path and method; the handler executes and produces a model and logical view name for server-rendered pages. A view resolver finds the configured template, which is rendered with model attributes. An unmapped route normally returns 404. Not every Spring handler renders a view: REST handlers can return response data directly, but this module focuses on server-rendered MVC. Trace each boundary so debugging distinguishes routing problems, validation failures, service errors and missing templates.",
    "steps": [
      "Start the local Spring lab as documented.",
      "Open /register and identify the GET controller method.",
      "Request an unmapped path and record the status.",
      "Draw the flow from DispatcherServlet to handler, model and view resolver."
    ],
    "expected": "GET /register renders the form; an unknown route returns 404.",
    "avoid": "Do not assume every response failure is a database problem; check routing and view resolution first.",
    "lab": "04-spring"
  },
  "Website Development::Controllers, handler methods and models": {
    "explanation": "A controller maps requests to methods. In a server-rendered application the handler adds named attributes to a Model and returns a logical view name. The template uses those attributes for presentation. @GetMapping and @PostMapping distinguish method-specific routing; use GET for retrieval and POST for form submission. The return value of a normal @Controller method can be interpreted as a view name, unlike a response-body handler. Use safe template escaping for values. The local Spring project includes a GET form and POST validation result; inspect both methods and the configured templates.",
    "steps": [
      "Inspect RegistrationController.java in the local Spring lab.",
      "Find the GET mapping and its view name.",
      "Submit fictional input through the POST mapping and inspect the model attribute in the result template.",
      "Change the displayed fictional label and rerun the application."
    ],
    "expected": "The GET renders register; valid POST renders result with the accepted name.",
    "avoid": "Do not expose unescaped input or assume returning a string always means writing it directly as response text.",
    "lab": "04-spring"
  },
  "Website Development::Form processing and exception handling": {
    "explanation": "A form handler binds submitted fields, validates values on the server and chooses a success or error response. Browser constraints are useful feedback but can be bypassed; validation must be repeated in server logic. Use dedicated form data rather than permitting arbitrary fields to update sensitive state. A real write operation requires authorization and suitable CSRF protection, not just field validation. The Spring lab is intentionally stateless: it validates a fictional name and code without creating an account or storing personal data. Report safe messages and status codes; do not expose internal exceptions.",
    "steps": [
      "Open the local form and submit a fictional name with code WEB.",
      "Submit a blank name or invalid code using an authorized local request.",
      "Inspect the status and returned message for each case.",
      "Check that an input containing markup is escaped in the result template."
    ],
    "expected": "Valid input gives an acceptance view; invalid input is rejected with 400; no account is created.",
    "avoid": "Do not confuse validation with authentication, authorization or actual account creation.",
    "lab": "04-spring"
  },
  "Website Development::Web server configuration and Spring applications": {
    "explanation": "A runtime executes the application's language; a web server/container handles requests. WAMP provides a PHP-oriented local stack and does not automatically host Java servlets. Java labs require a compatible JDK, dependencies and servlet container or an embedded server configured by Spring Boot. Keep development servers bound to the local interface; never expose them publicly without appropriate deployment hardening. A successful build compiles/packages files; a successful HTTP smoke test verifies that the application starts and serves the expected route. Document setup and verify the actual port instead of assuming all applications run on 8080.",
    "steps": [
      "Read the PHP and Spring lab READMEs and list their required runtimes.",
      "Build the Spring project with its documented Maven command.",
      "Run the packaged application locally and open its documented port and route.",
      "Stop the server and note the difference between a running response and connection failure."
    ],
    "expected": "The application serves a local registration form when running; the correct port is documented by the lab.",
    "avoid": "Do not run a Java WAR in a PHP-only stack or deploy a development server publicly.",
    "lab": "04-spring"
  },
  "Website Development::Introduction to Django and architecture": {
    "explanation": "Django is a Python web framework using Model, Template and View terminology. The URL configuration dispatches requests to views; views decide how to respond, models define data and the ORM retrieves records, templates generate presentation. Compared with traditional MVC, Django's template most closely matches the presentation View, while its view performs much controller-like request handling. A view can return HTML, JSON or another response type. Separate the responsibilities so a model query can be tested independently and templates can change without rewriting the data layer. Use the local catalog lab to follow the complete flow.",
    "steps": [
      "Open the Django lab's urls.py, views.py, models.py and template.",
      "Trace /courses/ from URL mapping to course_list.",
      "Identify the ORM query and context dictionary passed to render.",
      "Run the lab and compare the normal and empty catalog views."
    ],
    "expected": "The same route renders different content depending on the model records.",
    "avoid": "Do not equate Django's View with the presentation-only MVC View; the Django template renders presentation.",
    "lab": "05-django"
  },
  "Website Development::Django models and database backends": {
    "explanation": "A model defines fields and relationships. Field types constrain the intended representation: CharField stores bounded text, PositiveIntegerField represents nonnegative integers, and a unique code identifies a course. makemigrations creates migration files describing changes, while migrate applies those changes to the database. Review migration files before running them on important data. Django supports several relational backends; SQLite is suitable for this isolated training catalog. The existing lab includes an initial migration and repeatable fictional seed command. Never run practice commands against a production database or commit actual credentials.",
    "steps": [
      "Inspect Course in models.py and identify code, title and fee.",
      "In the local lab run python manage.py migrate.",
      "Run python manage.py seed_courses twice and verify there are still only two sample rows.",
      "Run python manage.py makemigrations --check --dry-run to compare model and migrations."
    ],
    "expected": "The schema matches the model and the repeatable seed does not duplicate courses.",
    "avoid": "A model change does not automatically modify a database until the required migration is applied.",
    "lab": "05-django"
  },
  "Website Development::Django URLs, views and templates": {
    "explanation": "The URL pattern maps a path to a view callable. The view queries model records and passes context to render; the template loops over those records and may use an empty clause for no data. The context name must match the template variable. Django templates normally escape interpolated HTML text, which helps prevent injection in ordinary HTML contexts; avoid disabling escaping for untrusted content. A read-only listing needs no write operation. For future form submissions, use server-side validation, permissions and CSRF protection. The lab includes list and empty-state tests and a separate escaping check.",
    "steps": [
      "Inspect urlpatterns and the course_list view in the local lab.",
      "Confirm the view passes the key courses and the template loops over courses.",
      "Run the documented seed command and open /courses/.",
      "Use the supplied tests to inspect empty data, an unknown route and escaped markup."
    ],
    "expected": "Two fictional titles are rendered after seeding; the empty-state test displays No courses are available.",
    "avoid": "Do not change the context key in one file without updating the template, or disable escaping for untrusted text.",
    "lab": "05-django"
  },
  "Website Development::Application testing and capstone": {
    "explanation": "Testing turns requirements into observable outcomes. Start with normal and empty states, invalid input, missing routes and safe output. A smoke test confirms the application runs; a targeted unit or integration test checks behavior such as database constraints or escaping. Record exact setup, input, expected result and actual result so another learner can reproduce the outcome. A failing check is a defect to investigate, not a reason to change the expected result to match the failure. The capstone should connect URL, view, model, migration and template; compare the same separation of concerns in PHP, Servlets/JSP and Spring.",
    "steps": [
      "Run the Django lab's python manage.py test and record results.",
      "Create a test matrix for seeded list, empty list, invalid or missing route and escaped data.",
      "Adapt the fictional catalog with one meaningful field and create the appropriate migration in a disposable local copy.",
      "Submit a README, architecture explanation, test evidence and a short framework comparison."
    ],
    "expected": "The documented tests pass or failures are explained with a reproducible fix; the adapted catalog uses fictional data.",
    "avoid": "Do not claim a deployment is production-ready merely because a local lab works.",
    "lab": "05-django"
  }
};
export function findGuidedTutorial(category:string,title:string){return guidedTutorials[category+'::'+title];}
