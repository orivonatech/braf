// Original subject-specific diagrams. Layout, data and edges are authored per concept.
export type TopicDiagramSpec={layout:string;nodes:{title:string;detail:string}[];edges:{from:number;to:number;label:string}[]};
export const topicDiagrams:Record<string,TopicDiagramSpec>={
  "Web request": {
    "layout": "exchange",
    "nodes": [
      {
        "title": "Browser",
        "detail": "GET /courses"
      },
      {
        "title": "HTTP server",
        "detail": "Route lookup"
      },
      {
        "title": "Response",
        "detail": "Status + body"
      },
      {
        "title": "Rendered page",
        "detail": "HTML or 404"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "request"
      },
      {
        "from": 1,
        "to": 2,
        "label": "lookup"
      },
      {
        "from": 2,
        "to": 3,
        "label": "render"
      }
    ]
  },
  "Secure HTTP exchange": {
    "layout": "layers",
    "nodes": [
      {
        "title": "URL",
        "detail": "Scheme / host / path"
      },
      {
        "title": "HTTP message",
        "detail": "GET /courses"
      },
      {
        "title": "TLS transport",
        "detail": "HTTPS only"
      },
      {
        "title": "Network",
        "detail": "Bytes in transit"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "parse"
      },
      {
        "from": 1,
        "to": 2,
        "label": "protect"
      },
      {
        "from": 2,
        "to": 3,
        "label": "send"
      }
    ]
  },
  "PHP variable and function": {
    "layout": "scope",
    "nodes": [
      {
        "title": "Caller scope",
        "detail": "$course"
      },
      {
        "title": "Function scope",
        "detail": "$name"
      },
      {
        "title": "Return string",
        "detail": "Course: + $name"
      },
      {
        "title": "Browser output",
        "detail": "echo"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "argument"
      },
      {
        "from": 1,
        "to": 2,
        "label": "concatenate"
      },
      {
        "from": 2,
        "to": 3,
        "label": "return"
      }
    ]
  },
  "PHP values and types": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Integer",
        "detail": "int(0)"
      },
      {
        "title": "Boolean",
        "detail": "false"
      },
      {
        "title": "Strict comparison",
        "detail": "=== checks type"
      },
      {
        "title": "Search outcome",
        "detail": "Found / Missing"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "position zero"
      },
      {
        "from": 1,
        "to": 2,
        "label": "no match"
      },
      {
        "from": 2,
        "to": 3,
        "label": "decision"
      }
    ]
  },
  "PHP decision": {
    "layout": "branch",
    "nodes": [
      {
        "title": "$fee",
        "detail": "Integer RWF"
      },
      {
        "title": "fee < 0?",
        "detail": "Invalid if true"
      },
      {
        "title": "fee === 0?",
        "detail": "Free if true"
      },
      {
        "title": "Paid",
        "detail": "Otherwise"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "evaluate"
      },
      {
        "from": 1,
        "to": 2,
        "label": "false"
      },
      {
        "from": 2,
        "to": 3,
        "label": "false"
      }
    ]
  },
  "PHP iteration": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "Fees array",
        "detail": "[1000, 2000, 3000]"
      },
      {
        "title": "Current item",
        "detail": "$fee"
      },
      {
        "title": "Accumulator",
        "detail": "$sum += $fee"
      },
      {
        "title": "Final output",
        "detail": "echo $sum"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "next item"
      },
      {
        "from": 1,
        "to": 2,
        "label": "add"
      },
      {
        "from": 2,
        "to": 1,
        "label": "repeat"
      },
      {
        "from": 2,
        "to": 3,
        "label": "done"
      }
    ]
  },
  "MVC flow": {
    "layout": "hub",
    "nodes": [
      {
        "title": "Browser",
        "detail": "GET /courses"
      },
      {
        "title": "Controller",
        "detail": "index()"
      },
      {
        "title": "Model",
        "detail": "Course records"
      },
      {
        "title": "View",
        "detail": "HTML list"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "request"
      },
      {
        "from": 1,
        "to": 2,
        "label": "query"
      },
      {
        "from": 2,
        "to": 1,
        "label": "data"
      },
      {
        "from": 1,
        "to": 3,
        "label": "render"
      }
    ]
  },
  "Servlet controller": {
    "layout": "branch",
    "nodes": [
      {
        "title": "HTTP request",
        "detail": "GET or POST"
      },
      {
        "title": "Servlet container",
        "detail": "/course mapping"
      },
      {
        "title": "doGet()",
        "detail": "Read resource"
      },
      {
        "title": "doPost()",
        "detail": "Process submission"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "dispatch"
      },
      {
        "from": 1,
        "to": 2,
        "label": "GET"
      },
      {
        "from": 1,
        "to": 3,
        "label": "POST"
      }
    ]
  },
  "Servlet lifecycle": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "init()",
        "detail": "Once per instance"
      },
      {
        "title": "service()",
        "detail": "First request"
      },
      {
        "title": "service()",
        "detail": "More requests"
      },
      {
        "title": "destroy()",
        "detail": "Instance removed"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "ready"
      },
      {
        "from": 1,
        "to": 2,
        "label": "repeat"
      },
      {
        "from": 2,
        "to": 3,
        "label": "shutdown"
      }
    ]
  },
  "Servlet form request": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Request parameter",
        "detail": "code"
      },
      {
        "title": "Validate",
        "detail": "Null / blank?"
      },
      {
        "title": "200 OK",
        "detail": "Valid code"
      },
      {
        "title": "400 Bad Request",
        "detail": "Missing code"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "read"
      },
      {
        "from": 1,
        "to": 2,
        "label": "valid"
      },
      {
        "from": 1,
        "to": 3,
        "label": "invalid"
      }
    ]
  },
  "JDBC query": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "Prepared SQL",
        "detail": "WHERE code = ?"
      },
      {
        "title": "Bound parameter",
        "detail": "WEB"
      },
      {
        "title": "Database table",
        "detail": "courses"
      },
      {
        "title": "ResultSet",
        "detail": "Matching rows"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "bind"
      },
      {
        "from": 1,
        "to": 2,
        "label": "execute"
      },
      {
        "from": 2,
        "to": 3,
        "label": "retrieve"
      }
    ]
  },
  "Forwarding a request": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Request A",
        "detail": "courseTitle attribute"
      },
      {
        "title": "Dispatch",
        "detail": "Forward or redirect"
      },
      {
        "title": "Forward",
        "detail": "Same request A"
      },
      {
        "title": "Redirect",
        "detail": "New request B"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "choose"
      },
      {
        "from": 1,
        "to": 2,
        "label": "server"
      },
      {
        "from": 1,
        "to": 3,
        "label": "browser"
      }
    ]
  },
  "JSP translation": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "courses.jsp",
        "detail": "Source markup"
      },
      {
        "title": "Generated Java",
        "detail": "Servlet source"
      },
      {
        "title": "Compiled class",
        "detail": "Bytecode"
      },
      {
        "title": "Response",
        "detail": "Rendered HTML"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "translate"
      },
      {
        "from": 1,
        "to": 2,
        "label": "compile"
      },
      {
        "from": 2,
        "to": 3,
        "label": "execute"
      }
    ]
  },
  "JSP scripting": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Page directive",
        "detail": "Content-Type"
      },
      {
        "title": "Expression",
        "detail": "<%= 2 + 3 %>"
      },
      {
        "title": "Server evaluation",
        "detail": "Integer 5"
      },
      {
        "title": "HTML response",
        "detail": "<p>5</p>"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "configure"
      },
      {
        "from": 1,
        "to": 2,
        "label": "evaluate"
      },
      {
        "from": 2,
        "to": 3,
        "label": "write"
      }
    ]
  },
  "JSP scopes and conditions": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Request scope",
        "detail": "available"
      },
      {
        "title": "c:if test",
        "detail": "Boolean value"
      },
      {
        "title": "True",
        "detail": "Render body"
      },
      {
        "title": "False",
        "detail": "Omit body"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "read"
      },
      {
        "from": 1,
        "to": 2,
        "label": "true"
      },
      {
        "from": 1,
        "to": 3,
        "label": "false"
      }
    ]
  },
  "JSP error handling": {
    "layout": "branch",
    "nodes": [
      {
        "title": "JSP execution",
        "detail": "Controlled exception?"
      },
      {
        "title": "Exception mapping",
        "detail": "error.jsp"
      },
      {
        "title": "Normal view",
        "detail": "Course details"
      },
      {
        "title": "Error view",
        "detail": "Generic message"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "failure"
      },
      {
        "from": 0,
        "to": 2,
        "label": "success"
      },
      {
        "from": 1,
        "to": 3,
        "label": "handle"
      }
    ]
  },
  "Spring dependency injection": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Repository service",
        "detail": "Real implementation"
      },
      {
        "title": "Test service",
        "detail": "Substitute"
      },
      {
        "title": "CourseService",
        "detail": "Shared interface"
      },
      {
        "title": "Controller",
        "detail": "Constructor injection"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "implements"
      },
      {
        "from": 1,
        "to": 2,
        "label": "implements"
      },
      {
        "from": 2,
        "to": 3,
        "label": "inject"
      }
    ]
  },
  "Spring MVC routing": {
    "layout": "hub",
    "nodes": [
      {
        "title": "DispatcherServlet",
        "detail": "Front controller"
      },
      {
        "title": "Handler mapping",
        "detail": "Find route"
      },
      {
        "title": "Controller",
        "detail": "Model + view name"
      },
      {
        "title": "View resolver",
        "detail": "Render template"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "route"
      },
      {
        "from": 1,
        "to": 2,
        "label": "invoke"
      },
      {
        "from": 2,
        "to": 3,
        "label": "resolve"
      }
    ]
  },
  "Spring controller": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "GET /courses",
        "detail": "Request"
      },
      {
        "title": "courses()",
        "detail": "Mapped handler"
      },
      {
        "title": "Model",
        "detail": "message attribute"
      },
      {
        "title": "View",
        "detail": "courses template"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "map"
      },
      {
        "from": 1,
        "to": 2,
        "label": "add"
      },
      {
        "from": 2,
        "to": 3,
        "label": "render"
      }
    ]
  },
  "Spring form validation": {
    "layout": "branch",
    "nodes": [
      {
        "title": "POST form",
        "detail": "name + code"
      },
      {
        "title": "Validation",
        "detail": "Required fields"
      },
      {
        "title": "Success view",
        "detail": "Accepted"
      },
      {
        "title": "Error view",
        "detail": "Try again"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "bind"
      },
      {
        "from": 1,
        "to": 2,
        "label": "valid"
      },
      {
        "from": 1,
        "to": 3,
        "label": "invalid"
      }
    ]
  },
  "Development server": {
    "layout": "compare",
    "nodes": [
      {
        "title": "PHP source",
        "detail": ".php"
      },
      {
        "title": "Java application",
        "detail": ".jar"
      },
      {
        "title": "Local runtime",
        "detail": "PHP or JVM"
      },
      {
        "title": "Browser",
        "detail": "Local HTTP port"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "PHP"
      },
      {
        "from": 1,
        "to": 2,
        "label": "Java"
      },
      {
        "from": 2,
        "to": 3,
        "label": "serve"
      }
    ]
  },
  "Django MTV architecture": {
    "layout": "hub",
    "nodes": [
      {
        "title": "URLconf",
        "detail": "/courses/"
      },
      {
        "title": "View",
        "detail": "course_list()"
      },
      {
        "title": "Model / ORM",
        "detail": "Course.objects"
      },
      {
        "title": "Template",
        "detail": "courses/list.html"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "dispatch"
      },
      {
        "from": 1,
        "to": 2,
        "label": "query"
      },
      {
        "from": 2,
        "to": 1,
        "label": "records"
      },
      {
        "from": 1,
        "to": 3,
        "label": "context"
      }
    ]
  },
  "Django models and migrations": {
    "layout": "layers",
    "nodes": [
      {
        "title": "Python model",
        "detail": "Course fields"
      },
      {
        "title": "Migration file",
        "detail": "Schema operations"
      },
      {
        "title": "Database schema",
        "detail": "id / title / fee"
      },
      {
        "title": "Stored record",
        "detail": "WEB · 0"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "makemigrations"
      },
      {
        "from": 1,
        "to": 2,
        "label": "migrate"
      },
      {
        "from": 2,
        "to": 3,
        "label": "insert"
      }
    ]
  },
  "Django catalog rendering": {
    "layout": "branch",
    "nodes": [
      {
        "title": "QuerySet",
        "detail": "Course.objects.all()"
      },
      {
        "title": "Template loop",
        "detail": "Any rows?"
      },
      {
        "title": "For loop",
        "detail": "Course titles"
      },
      {
        "title": "Empty clause",
        "detail": "No courses"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "context"
      },
      {
        "from": 1,
        "to": 2,
        "label": "rows"
      },
      {
        "from": 1,
        "to": 3,
        "label": "empty"
      }
    ]
  },
  "Application acceptance": {
    "layout": "matrix",
    "nodes": [
      {
        "title": "Normal route",
        "detail": "200 + titles"
      },
      {
        "title": "Empty database",
        "detail": "Empty message"
      },
      {
        "title": "Unknown URL",
        "detail": "404"
      },
      {
        "title": "Invalid input",
        "detail": "Validation error"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "check next"
      },
      {
        "from": 1,
        "to": 2,
        "label": "check next"
      },
      {
        "from": 2,
        "to": 3,
        "label": "check next"
      }
    ]
  },
  "Information processing": {
    "layout": "exchange",
    "nodes": [
      {
        "title": "Keyboard",
        "detail": "12 + 8"
      },
      {
        "title": "CPU + RAM",
        "detail": "Calculate"
      },
      {
        "title": "Monitor",
        "detail": "20"
      },
      {
        "title": "Persistent storage",
        "detail": "Saved file"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "input"
      },
      {
        "from": 1,
        "to": 2,
        "label": "output"
      },
      {
        "from": 1,
        "to": 3,
        "label": "save"
      }
    ]
  },
  "Memory and storage": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "SSD file",
        "detail": "Inventory.xlsx"
      },
      {
        "title": "RAM",
        "detail": "Open workbook"
      },
      {
        "title": "CPU",
        "detail": "Change quantity"
      },
      {
        "title": "Saved file",
        "detail": "Persistent copy"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "load"
      },
      {
        "from": 1,
        "to": 2,
        "label": "edit"
      },
      {
        "from": 2,
        "to": 1,
        "label": "working data"
      },
      {
        "from": 1,
        "to": 3,
        "label": "save"
      }
    ]
  },
  "Organize files": {
    "layout": "tree",
    "nodes": [
      {
        "title": "BRAF_Practice",
        "detail": "Root folder"
      },
      {
        "title": "Documents",
        "detail": "Reports"
      },
      {
        "title": "Spreadsheets",
        "detail": "Inventory"
      },
      {
        "title": "Report v02",
        "detail": "Named file"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "folder"
      },
      {
        "from": 0,
        "to": 2,
        "label": "folder"
      },
      {
        "from": 1,
        "to": 3,
        "label": "file"
      }
    ]
  },
  "Keyboard and troubleshooting": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "Report task",
        "detail": "Type content"
      },
      {
        "title": "Keyboard shortcut",
        "detail": "Ctrl+S"
      },
      {
        "title": "Saved document",
        "detail": "File location"
      },
      {
        "title": "Reopen",
        "detail": "Verify content"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "perform"
      },
      {
        "from": 1,
        "to": 2,
        "label": "save"
      },
      {
        "from": 2,
        "to": 3,
        "label": "test"
      }
    ]
  },
  "From draft to formatted document": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Draft text",
        "detail": "Weekly activity report"
      },
      {
        "title": "Style settings",
        "detail": "Heading 1"
      },
      {
        "title": "Formatted heading",
        "detail": "Bold · 16 pt"
      },
      {
        "title": "Proofread",
        "detail": "Check structure"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "apply"
      },
      {
        "from": 1,
        "to": 2,
        "label": "format"
      },
      {
        "from": 2,
        "to": 3,
        "label": "review"
      }
    ]
  },
  "Paragraph alignment": {
    "layout": "matrix",
    "nodes": [
      {
        "title": "Left",
        "detail": "Body text"
      },
      {
        "title": "Centre",
        "detail": "Title"
      },
      {
        "title": "Right",
        "detail": "Date / amount"
      },
      {
        "title": "Justify",
        "detail": "Both margins"
      }
    ],
    "edges": []
  },
  "Tables and mail merge": {
    "layout": "hub",
    "nodes": [
      {
        "title": "Main letter",
        "detail": "Dear «FirstName»"
      },
      {
        "title": "Recipient table",
        "detail": "Learner A / B"
      },
      {
        "title": "Merge engine",
        "detail": "Match fields"
      },
      {
        "title": "Personalized letters",
        "detail": "A and B"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "template"
      },
      {
        "from": 1,
        "to": 2,
        "label": "records"
      },
      {
        "from": 2,
        "to": 3,
        "label": "merge"
      }
    ]
  },
  "Page layout and PDF export": {
    "layout": "layers",
    "nodes": [
      {
        "title": "Page setup",
        "detail": "A4 + margins"
      },
      {
        "title": "Header/footer",
        "detail": "Page number field"
      },
      {
        "title": "Print preview",
        "detail": "Page 1 of 2"
      },
      {
        "title": "PDF output",
        "detail": "Activity_Report.pdf"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "configure"
      },
      {
        "from": 1,
        "to": 2,
        "label": "review"
      },
      {
        "from": 2,
        "to": 3,
        "label": "export"
      }
    ]
  },
  "Cells, rows and columns": {
    "layout": "matrix",
    "nodes": [
      {
        "title": "Column A",
        "detail": "Labels"
      },
      {
        "title": "Column B",
        "detail": "Numbers"
      },
      {
        "title": "Row 2",
        "detail": "A2 / B2 = 12"
      },
      {
        "title": "Row 3",
        "detail": "A3 / B3 = 8"
      }
    ],
    "edges": []
  },
  "Calculate with a formula": {
    "layout": "hub",
    "nodes": [
      {
        "title": "B2",
        "detail": "12"
      },
      {
        "title": "B3",
        "detail": "8"
      },
      {
        "title": "B4",
        "detail": "5"
      },
      {
        "title": "SUM(B2:B4)",
        "detail": "25"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 3,
        "label": "add"
      },
      {
        "from": 1,
        "to": 3,
        "label": "add"
      },
      {
        "from": 2,
        "to": 3,
        "label": "add"
      }
    ]
  },
  "Compare values using a chart": {
    "layout": "matrix",
    "nodes": [
      {
        "title": "Region A",
        "detail": "12 units"
      },
      {
        "title": "Region B",
        "detail": "8 units"
      },
      {
        "title": "Region C",
        "detail": "5 units"
      },
      {
        "title": "Comparison",
        "detail": "A is highest"
      }
    ],
    "edges": []
  },
  "Format, fill and print": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "Numeric value",
        "detail": "1500"
      },
      {
        "title": "Display format",
        "detail": "1,500"
      },
      {
        "title": "Series fill",
        "detail": "1, 2, 3, 4"
      },
      {
        "title": "Print preview",
        "detail": "Fit columns"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "format"
      },
      {
        "from": 1,
        "to": 2,
        "label": "fill"
      },
      {
        "from": 2,
        "to": 3,
        "label": "preview"
      }
    ]
  },
  "Build a slide sequence": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "Slide 1",
        "detail": "Travel"
      },
      {
        "title": "Slide 2",
        "detail": "Agenda"
      },
      {
        "title": "Slide 3",
        "detail": "North Carolina"
      },
      {
        "title": "Final slide",
        "detail": "Q&A"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "introduce"
      },
      {
        "from": 1,
        "to": 2,
        "label": "develop"
      },
      {
        "from": 2,
        "to": 3,
        "label": "close"
      }
    ]
  },
  "Design and format a slide": {
    "layout": "layers",
    "nodes": [
      {
        "title": "Title placeholder",
        "detail": "Travel"
      },
      {
        "title": "Theme",
        "detail": "Consistent type / colors"
      },
      {
        "title": "Content layout",
        "detail": "Readable hierarchy"
      },
      {
        "title": "Slide check",
        "detail": "Clear message"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "style"
      },
      {
        "from": 1,
        "to": 2,
        "label": "arrange"
      },
      {
        "from": 2,
        "to": 3,
        "label": "review"
      }
    ]
  },
  "Slide transitions": {
    "layout": "exchange",
    "nodes": [
      {
        "title": "Slide 1",
        "detail": "Travel"
      },
      {
        "title": "Transition effect",
        "detail": "Fade"
      },
      {
        "title": "Slide 2",
        "detail": "Agenda"
      },
      {
        "title": "Timing",
        "detail": "Between slides"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "leave"
      },
      {
        "from": 1,
        "to": 2,
        "label": "enter"
      },
      {
        "from": 3,
        "to": 1,
        "label": "duration"
      }
    ]
  },
  "Object animation sequence": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "Object hidden",
        "detail": "Before entrance"
      },
      {
        "title": "Entrance",
        "detail": "Picture appears"
      },
      {
        "title": "Emphasis",
        "detail": "Picture highlighted"
      },
      {
        "title": "Exit",
        "detail": "Picture disappears"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "appear"
      },
      {
        "from": 1,
        "to": 2,
        "label": "emphasize"
      },
      {
        "from": 2,
        "to": 3,
        "label": "exit"
      }
    ]
  },
  "Present, save and print": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Slide deck",
        "detail": "Travel.pptx"
      },
      {
        "title": "Presentation ready",
        "detail": "Rehearsed"
      },
      {
        "title": "Slideshow",
        "detail": "Present to audience"
      },
      {
        "title": "Handout",
        "detail": "3 slides per page"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "check"
      },
      {
        "from": 1,
        "to": 2,
        "label": "present"
      },
      {
        "from": 1,
        "to": 3,
        "label": "print"
      }
    ]
  },
  "Share a document safely": {
    "layout": "tree",
    "nodes": [
      {
        "title": "File owner",
        "detail": "Training report"
      },
      {
        "title": "Restricted access",
        "detail": "Not public"
      },
      {
        "title": "Learner A",
        "detail": "Viewer"
      },
      {
        "title": "Permission audit",
        "detail": "Check access"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "share"
      },
      {
        "from": 1,
        "to": 2,
        "label": "grant"
      },
      {
        "from": 1,
        "to": 3,
        "label": "review"
      }
    ]
  },
  "Email and meeting communication": {
    "layout": "hub",
    "nodes": [
      {
        "title": "Recipient",
        "detail": "Correct address"
      },
      {
        "title": "Message",
        "detail": "Training schedule"
      },
      {
        "title": "Calendar",
        "detail": "Date and time"
      },
      {
        "title": "Draft review",
        "detail": "Authorized sending"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 3,
        "label": "verify"
      },
      {
        "from": 1,
        "to": 3,
        "label": "verify"
      },
      {
        "from": 2,
        "to": 3,
        "label": "verify"
      }
    ]
  },
  "Collaborative documents and spreadsheets": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "Report v1",
        "detail": "Shared document"
      },
      {
        "title": "Comment",
        "detail": "Verify attendance"
      },
      {
        "title": "Revision",
        "detail": "Correct total"
      },
      {
        "title": "Reviewed report",
        "detail": "25 entries"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "review"
      },
      {
        "from": 1,
        "to": 2,
        "label": "resolve"
      },
      {
        "from": 2,
        "to": 3,
        "label": "approve"
      },
      {
        "from": 3,
        "to": 0,
        "label": "version"
      }
    ]
  },
  "Forms, notes and task organization": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "Feedback form",
        "detail": "Questions"
      },
      {
        "title": "Test response",
        "detail": "4/5 rating"
      },
      {
        "title": "Response sheet",
        "detail": "Recorded row"
      },
      {
        "title": "Summary",
        "detail": "Review responses"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "submit"
      },
      {
        "from": 1,
        "to": 2,
        "label": "store"
      },
      {
        "from": 2,
        "to": 3,
        "label": "summarize"
      }
    ]
  },
  "Browser request and response": {
    "layout": "exchange",
    "nodes": [
      {
        "title": "Address bar",
        "detail": "example.org"
      },
      {
        "title": "Browser",
        "detail": "HTTP request"
      },
      {
        "title": "Web server",
        "detail": "Webpage response"
      },
      {
        "title": "History controls",
        "detail": "Back / forward"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "open"
      },
      {
        "from": 1,
        "to": 2,
        "label": "request"
      },
      {
        "from": 2,
        "to": 1,
        "label": "response"
      },
      {
        "from": 1,
        "to": 3,
        "label": "navigate"
      }
    ]
  },
  "Search and verify information": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Search result A",
        "detail": "Publisher + date"
      },
      {
        "title": "Search result B",
        "detail": "Independent source"
      },
      {
        "title": "Evidence check",
        "detail": "Compare claims"
      },
      {
        "title": "Verified note",
        "detail": "Record source"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "compare"
      },
      {
        "from": 1,
        "to": 2,
        "label": "compare"
      },
      {
        "from": 2,
        "to": 3,
        "label": "verify"
      }
    ]
  },
  "Safe browsing and downloads": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Unexpected request",
        "detail": "Verification code"
      },
      {
        "title": "Known official website",
        "detail": "Verify independently"
      },
      {
        "title": "Legitimate action",
        "detail": "Continue safely"
      },
      {
        "title": "Suspicious action",
        "detail": "Stop and report"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "check"
      },
      {
        "from": 1,
        "to": 2,
        "label": "confirmed"
      },
      {
        "from": 1,
        "to": 3,
        "label": "not confirmed"
      }
    ]
  },
  "Use browser tabs and online resources": {
    "layout": "hub",
    "nodes": [
      {
        "title": "Tab 1",
        "detail": "Course notes"
      },
      {
        "title": "Tab 2",
        "detail": "Official documentation"
      },
      {
        "title": "Compare",
        "detail": "Relevant information"
      },
      {
        "title": "Bookmark",
        "detail": "Source notes"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "read"
      },
      {
        "from": 1,
        "to": 2,
        "label": "read"
      },
      {
        "from": 2,
        "to": 3,
        "label": "save"
      }
    ]
  },
  "How generative AI works": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "Prompt",
        "detail": "Summarize 12, 8, 5"
      },
      {
        "title": "Generated draft",
        "detail": "26 entries (wrong)"
      },
      {
        "title": "Independent calculation",
        "detail": "12 + 8 + 5"
      },
      {
        "title": "Verified result",
        "detail": "25"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "generate"
      },
      {
        "from": 1,
        "to": 2,
        "label": "check"
      },
      {
        "from": 2,
        "to": 3,
        "label": "correct"
      }
    ]
  },
  "Improve a prompt": {
    "layout": "layers",
    "nodes": [
      {
        "title": "Vague request",
        "detail": "Write a report"
      },
      {
        "title": "Specific task",
        "detail": "100 words"
      },
      {
        "title": "Supplied evidence",
        "detail": "Three facts"
      },
      {
        "title": "Refined prompt",
        "detail": "Flag missing facts"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "add scope"
      },
      {
        "from": 1,
        "to": 2,
        "label": "add context"
      },
      {
        "from": 2,
        "to": 3,
        "label": "add constraint"
      }
    ]
  },
  "Verify claims and protect data": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Generated claim",
        "detail": "20,000 RWF"
      },
      {
        "title": "Source quantities",
        "detail": "12 × 1,500"
      },
      {
        "title": "Check calculation",
        "detail": "18,000 RWF"
      },
      {
        "title": "Corrected answer",
        "detail": "Fictional data only"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "compare"
      },
      {
        "from": 1,
        "to": 2,
        "label": "calculate"
      },
      {
        "from": 2,
        "to": 3,
        "label": "correct"
      }
    ]
  },
  "AI-assisted office workflow": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "Verified facts",
        "detail": "Meeting agenda"
      },
      {
        "title": "AI outline",
        "detail": "Draft structure"
      },
      {
        "title": "Human review",
        "detail": "Accuracy + privacy"
      },
      {
        "title": "Approved document",
        "detail": "Correction log"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "draft"
      },
      {
        "from": 1,
        "to": 2,
        "label": "review"
      },
      {
        "from": 2,
        "to": 3,
        "label": "approve"
      },
      {
        "from": 2,
        "to": 1,
        "label": "revise"
      }
    ]
  },
  "Customer journey and campaign goal": {
    "layout": "pipeline",
    "nodes": [
      {
        "title": "Awareness",
        "detail": "Course announcement"
      },
      {
        "title": "Consideration",
        "detail": "Schedule and details"
      },
      {
        "title": "Enquiry",
        "detail": "Ask about training"
      },
      {
        "title": "Goal",
        "detail": "20 enquiries / 4 weeks"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "learn"
      },
      {
        "from": 1,
        "to": 2,
        "label": "respond"
      },
      {
        "from": 2,
        "to": 3,
        "label": "measure"
      }
    ]
  },
  "Plan content and brand consistency": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "Monday plan",
        "detail": "Practical tip"
      },
      {
        "title": "Create caption",
        "detail": "Useful message"
      },
      {
        "title": "Design visual",
        "detail": "Readable contrast"
      },
      {
        "title": "Review",
        "detail": "Dates and permission"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "write"
      },
      {
        "from": 1,
        "to": 2,
        "label": "design"
      },
      {
        "from": 2,
        "to": 3,
        "label": "check"
      }
    ]
  },
  "Channel selection and engagement": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Audience need",
        "detail": "Course information"
      },
      {
        "title": "Channel choice",
        "detail": "Website / social"
      },
      {
        "title": "Public response",
        "detail": "Acknowledge"
      },
      {
        "title": "Private support",
        "detail": "Protect personal details"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "choose"
      },
      {
        "from": 1,
        "to": 2,
        "label": "publish"
      },
      {
        "from": 2,
        "to": 3,
        "label": "when needed"
      }
    ]
  },
  "Calculate campaign metrics": {
    "layout": "layers",
    "nodes": [
      {
        "title": "Impressions",
        "detail": "2,000"
      },
      {
        "title": "Clicks",
        "detail": "80 · 4% CTR"
      },
      {
        "title": "Enquiries",
        "detail": "10 · 12.5% of clicks"
      },
      {
        "title": "Review",
        "detail": "Compare campaign goal"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "click rate"
      },
      {
        "from": 1,
        "to": 2,
        "label": "enquiry rate"
      },
      {
        "from": 2,
        "to": 3,
        "label": "evaluate"
      }
    ]
  },
  "Protect account access": {
    "layout": "tree",
    "nodes": [
      {
        "title": "Account",
        "detail": "Sign-in protected"
      },
      {
        "title": "Password",
        "detail": "Unique and long"
      },
      {
        "title": "Second factor",
        "detail": "Authenticator / key"
      },
      {
        "title": "Recovery",
        "detail": "Secure plan"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "credential"
      },
      {
        "from": 0,
        "to": 2,
        "label": "verify"
      },
      {
        "from": 0,
        "to": 3,
        "label": "recover"
      }
    ]
  },
  "Recognize and respond to phishing": {
    "layout": "branch",
    "nodes": [
      {
        "title": "Urgent message",
        "detail": "Requests code"
      },
      {
        "title": "Independent check",
        "detail": "Known contact"
      },
      {
        "title": "Do not disclose",
        "detail": "Keep code private"
      },
      {
        "title": "Report",
        "detail": "Suspicious message"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "verify"
      },
      {
        "from": 1,
        "to": 2,
        "label": "protect"
      },
      {
        "from": 2,
        "to": 3,
        "label": "report"
      }
    ]
  },
  "Safe device and browsing practices": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Unexpected pop-up",
        "detail": "Untrusted update"
      },
      {
        "title": "Official settings",
        "detail": "Approved source"
      },
      {
        "title": "Decision",
        "detail": "Use official channel"
      },
      {
        "title": "Device safety",
        "detail": "Update and lock"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "reject"
      },
      {
        "from": 1,
        "to": 2,
        "label": "accept"
      },
      {
        "from": 2,
        "to": 3,
        "label": "maintain"
      }
    ]
  },
  "Data protection and incident recovery": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "Restricted file",
        "detail": "Viewer access"
      },
      {
        "title": "Separate backup",
        "detail": "Recoverable copy"
      },
      {
        "title": "Incident report",
        "detail": "Authorized support"
      },
      {
        "title": "Restore and verify",
        "detail": "Recovery"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "backup"
      },
      {
        "from": 0,
        "to": 2,
        "label": "incident"
      },
      {
        "from": 2,
        "to": 3,
        "label": "restore"
      },
      {
        "from": 1,
        "to": 3,
        "label": "copy"
      }
    ]
  },
  "Professional profile and portfolio": {
    "layout": "hub",
    "nodes": [
      {
        "title": "Service",
        "detail": "Document formatting"
      },
      {
        "title": "Scope",
        "detail": "Up to 10 pages"
      },
      {
        "title": "Portfolio evidence",
        "detail": "Labeled practice report"
      },
      {
        "title": "Client evaluation",
        "detail": "Relevant skills"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 3,
        "label": "offer"
      },
      {
        "from": 1,
        "to": 3,
        "label": "boundaries"
      },
      {
        "from": 2,
        "to": 3,
        "label": "evidence"
      }
    ]
  },
  "Prepare a proposal and estimate": {
    "layout": "compare",
    "nodes": [
      {
        "title": "Labor",
        "detail": "6 × 3,000 RWF"
      },
      {
        "title": "Additional cost",
        "detail": "2,000 RWF"
      },
      {
        "title": "Total estimate",
        "detail": "20,000 RWF"
      },
      {
        "title": "Agreement",
        "detail": "Approved scope"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 2,
        "label": "add"
      },
      {
        "from": 1,
        "to": 2,
        "label": "add"
      },
      {
        "from": 2,
        "to": 3,
        "label": "agree"
      }
    ]
  },
  "Manage project delivery": {
    "layout": "timeline",
    "nodes": [
      {
        "title": "Outline",
        "detail": "Agree requirements"
      },
      {
        "title": "Draft",
        "detail": "Complete work"
      },
      {
        "title": "Review",
        "detail": "Verify with client"
      },
      {
        "title": "Delivery",
        "detail": "Tested final file"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "build"
      },
      {
        "from": 1,
        "to": 2,
        "label": "check"
      },
      {
        "from": 2,
        "to": 3,
        "label": "deliver"
      }
    ]
  },
  "Safe payments and professional review": {
    "layout": "cycle",
    "nodes": [
      {
        "title": "Agreed terms",
        "detail": "Payment arrangement"
      },
      {
        "title": "Official record",
        "detail": "Verify payment"
      },
      {
        "title": "Project handover",
        "detail": "Approved delivery"
      },
      {
        "title": "Quality review",
        "detail": "Portfolio checklist"
      }
    ],
    "edges": [
      {
        "from": 0,
        "to": 1,
        "label": "verify"
      },
      {
        "from": 1,
        "to": 2,
        "label": "handover"
      },
      {
        "from": 2,
        "to": 3,
        "label": "reflect"
      },
      {
        "from": 3,
        "to": 0,
        "label": "improve"
      }
    ]
  }
};
