// Original, deterministic teaching simulations. These do not execute arbitrary learner code.
export type DemoValue={key:string;value:string};
export type DemoFrame={label:string;explanation:string;values:DemoValue[]};
export type WebDemo={title:string;name:string;visual:string;inputLabel:string;cases:{input:string;code:string;frames:DemoFrame[]}[]};
export const webCourseDemos:WebDemo[]=[
  {
    "title": "Internet, World Wide Web and browsers",
    "name": "Web request",
    "visual": "network",
    "inputLabel": "Choose a page",
    "cases": [
      {
        "input": "/courses",
        "code": "GET /courses HTTP/1.1\nHost: example.com",
        "frames": [
          {
            "label": "Browser request",
            "explanation": "The browser asks for a specific resource.",
            "values": [
              {
                "key": "URL",
                "value": "/courses"
              },
              {
                "key": "HTTP method",
                "value": "GET"
              }
            ]
          },
          {
            "label": "Server lookup",
            "explanation": "The server searches its resource routes.",
            "values": [
              {
                "key": "Route",
                "value": "/courses"
              },
              {
                "key": "Found",
                "value": "Yes"
              }
            ]
          },
          {
            "label": "HTTP response",
            "explanation": "The server returns a status and content.",
            "values": [
              {
                "key": "Status",
                "value": "200 OK"
              },
              {
                "key": "Content-Type",
                "value": "text/html"
              }
            ]
          },
          {
            "label": "Browser display",
            "explanation": "The browser renders the received document.",
            "values": [
              {
                "key": "Page",
                "value": "Course catalog"
              }
            ]
          }
        ]
      },
      {
        "input": "/missing",
        "code": "GET /missing HTTP/1.1\nHost: example.com",
        "frames": [
          {
            "label": "Browser request",
            "explanation": "The browser asks for a specific resource.",
            "values": [
              {
                "key": "URL",
                "value": "/missing"
              },
              {
                "key": "HTTP method",
                "value": "GET"
              }
            ]
          },
          {
            "label": "Server lookup",
            "explanation": "The server searches its resource routes.",
            "values": [
              {
                "key": "Route",
                "value": "/missing"
              },
              {
                "key": "Found",
                "value": "No"
              }
            ]
          },
          {
            "label": "HTTP response",
            "explanation": "The server returns a status and content.",
            "values": [
              {
                "key": "Status",
                "value": "404 Not Found"
              },
              {
                "key": "Content-Type",
                "value": "text/html"
              }
            ]
          },
          {
            "label": "Browser display",
            "explanation": "The browser renders the received document.",
            "values": [
              {
                "key": "Page",
                "value": "Page not found"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "URLs, MIME types, HTTP and HTTPS",
    "name": "Secure HTTP exchange",
    "visual": "network",
    "inputLabel": "Choose protocol",
    "cases": [
      {
        "input": "https://example.com/courses",
        "code": "https://example.com/courses\nGET /courses\nContent-Type: text/html",
        "frames": [
          {
            "label": "URL parsing",
            "explanation": "Separate the scheme, host and path.",
            "values": [
              {
                "key": "Scheme",
                "value": "https"
              },
              {
                "key": "Host",
                "value": "example.com"
              },
              {
                "key": "Path",
                "value": "/courses"
              }
            ]
          },
          {
            "label": "Connection",
            "explanation": "HTTPS uses TLS to protect the transport; HTTP does not.",
            "values": [
              {
                "key": "Transport",
                "value": "TLS encrypted"
              },
              {
                "key": "Request",
                "value": "GET /courses"
              }
            ]
          },
          {
            "label": "Interpret response",
            "explanation": "Content-Type tells the browser which representation it received.",
            "values": [
              {
                "key": "Status",
                "value": "200 OK"
              },
              {
                "key": "Media type",
                "value": "text/html"
              },
              {
                "key": "Render as",
                "value": "HTML document"
              }
            ]
          }
        ]
      },
      {
        "input": "http://example.com/courses",
        "code": "http://example.com/courses\nGET /courses\nContent-Type: text/html",
        "frames": [
          {
            "label": "URL parsing",
            "explanation": "Separate the scheme, host and path.",
            "values": [
              {
                "key": "Scheme",
                "value": "http"
              },
              {
                "key": "Host",
                "value": "example.com"
              },
              {
                "key": "Path",
                "value": "/courses"
              }
            ]
          },
          {
            "label": "Connection",
            "explanation": "HTTPS uses TLS to protect the transport; HTTP does not.",
            "values": [
              {
                "key": "Transport",
                "value": "Plain HTTP"
              },
              {
                "key": "Request",
                "value": "GET /courses"
              }
            ]
          },
          {
            "label": "Interpret response",
            "explanation": "Content-Type tells the browser which representation it received.",
            "values": [
              {
                "key": "Status",
                "value": "200 OK"
              },
              {
                "key": "Media type",
                "value": "text/html"
              },
              {
                "key": "Render as",
                "value": "HTML document"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "PHP setup, syntax and variables",
    "name": "PHP variable and function",
    "visual": "trace",
    "inputLabel": "Course name",
    "cases": [
      {
        "input": "Web Development",
        "code": "<?php\n$course = 'Web Development';\nfunction label($name) {\n  return 'Course: ' . $name;\n}\necho label($course);",
        "frames": [
          {
            "label": "Assign variable",
            "explanation": "The string is stored in the variable $course.",
            "values": [
              {
                "key": "$course",
                "value": "Web Development"
              },
              {
                "key": "Output",
                "value": "Not produced yet"
              }
            ]
          },
          {
            "label": "Call function",
            "explanation": "A copy of the value becomes the parameter $name.",
            "values": [
              {
                "key": "$course",
                "value": "Web Development"
              },
              {
                "key": "$name",
                "value": "Web Development"
              }
            ]
          },
          {
            "label": "Return value",
            "explanation": "The concatenation operator joins the prefix and parameter.",
            "values": [
              {
                "key": "Return",
                "value": "Course: Web Development"
              }
            ]
          },
          {
            "label": "Echo",
            "explanation": "The caller prints the returned value.",
            "values": [
              {
                "key": "Browser output",
                "value": "Course: Web Development"
              }
            ]
          }
        ]
      },
      {
        "input": "Photography",
        "code": "<?php\n$course = 'Photography';\nfunction label($name) {\n  return 'Course: ' . $name;\n}\necho label($course);",
        "frames": [
          {
            "label": "Assign variable",
            "explanation": "The string is stored in the variable $course.",
            "values": [
              {
                "key": "$course",
                "value": "Photography"
              },
              {
                "key": "Output",
                "value": "Not produced yet"
              }
            ]
          },
          {
            "label": "Call function",
            "explanation": "A copy of the value becomes the parameter $name.",
            "values": [
              {
                "key": "$course",
                "value": "Photography"
              },
              {
                "key": "$name",
                "value": "Photography"
              }
            ]
          },
          {
            "label": "Return value",
            "explanation": "The concatenation operator joins the prefix and parameter.",
            "values": [
              {
                "key": "Return",
                "value": "Course: Photography"
              }
            ]
          },
          {
            "label": "Echo",
            "explanation": "The caller prints the returned value.",
            "values": [
              {
                "key": "Browser output",
                "value": "Course: Photography"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "PHP data types and strings",
    "name": "PHP values and types",
    "visual": "trace",
    "inputLabel": "Search term",
    "cases": [
      {
        "input": "PHP",
        "code": "<?php\n$price = 1500;\n$items = ['PHP', 'JSP'];\n$pos = strpos('PHP course', 'PHP');\necho $pos === 0 ? 'Found' : 'Missing';",
        "frames": [
          {
            "label": "Inspect data types",
            "explanation": "Values have different types.",
            "values": [
              {
                "key": "$price",
                "value": "int(1500)"
              },
              {
                "key": "$items",
                "value": "array(2)"
              },
              {
                "key": "Search term",
                "value": "PHP"
              }
            ]
          },
          {
            "label": "Evaluate strpos",
            "explanation": "A match at the first character returns integer zero; no match returns false.",
            "values": [
              {
                "key": "$pos",
                "value": "int(0)"
              }
            ]
          },
          {
            "label": "Compare strictly",
            "explanation": "Zero and false are different types.",
            "values": [
              {
                "key": "$pos === 0",
                "value": "true"
              },
              {
                "key": "Output",
                "value": "Found"
              }
            ]
          }
        ]
      },
      {
        "input": "Java",
        "code": "<?php\n$price = 1500;\n$items = ['PHP', 'JSP'];\n$pos = strpos('PHP course', 'Java');\necho $pos === 0 ? 'Found' : 'Missing';",
        "frames": [
          {
            "label": "Inspect data types",
            "explanation": "Values have different types.",
            "values": [
              {
                "key": "$price",
                "value": "int(1500)"
              },
              {
                "key": "$items",
                "value": "array(2)"
              },
              {
                "key": "Search term",
                "value": "Java"
              }
            ]
          },
          {
            "label": "Evaluate strpos",
            "explanation": "A match at the first character returns integer zero; no match returns false.",
            "values": [
              {
                "key": "$pos",
                "value": "bool(false)"
              }
            ]
          },
          {
            "label": "Compare strictly",
            "explanation": "Zero and false are different types.",
            "values": [
              {
                "key": "$pos === 0",
                "value": "false"
              },
              {
                "key": "Output",
                "value": "Missing"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "PHP operators and decision making",
    "name": "PHP decision",
    "visual": "branch",
    "inputLabel": "Course fee (RWF)",
    "cases": [
      {
        "input": "0",
        "code": "<?php\n$fee = 0;\nif ($fee < 0) echo 'Invalid';\nelseif ($fee === 0) echo 'Free';\nelse echo 'Paid';",
        "frames": [
          {
            "label": "Read the fee",
            "explanation": "The variable contains an integer amount.",
            "values": [
              {
                "key": "$fee",
                "value": "0"
              }
            ]
          },
          {
            "label": "Check invalid fee",
            "explanation": "A negative fee fails validation.",
            "values": [
              {
                "key": "$fee < 0",
                "value": "false"
              }
            ]
          },
          {
            "label": "Select branch",
            "explanation": "Only the matching branch runs.",
            "values": [
              {
                "key": "Branch",
                "value": "Free"
              },
              {
                "key": "Output",
                "value": "Free"
              }
            ]
          }
        ]
      },
      {
        "input": "25000",
        "code": "<?php\n$fee = 25000;\nif ($fee < 0) echo 'Invalid';\nelseif ($fee === 0) echo 'Free';\nelse echo 'Paid';",
        "frames": [
          {
            "label": "Read the fee",
            "explanation": "The variable contains an integer amount.",
            "values": [
              {
                "key": "$fee",
                "value": "25000"
              }
            ]
          },
          {
            "label": "Check invalid fee",
            "explanation": "A negative fee fails validation.",
            "values": [
              {
                "key": "$fee < 0",
                "value": "false"
              }
            ]
          },
          {
            "label": "Select branch",
            "explanation": "Only the matching branch runs.",
            "values": [
              {
                "key": "Branch",
                "value": "Paid"
              },
              {
                "key": "Output",
                "value": "Paid"
              }
            ]
          }
        ]
      },
      {
        "input": "-1",
        "code": "<?php\n$fee = -1;\nif ($fee < 0) echo 'Invalid';\nelseif ($fee === 0) echo 'Free';\nelse echo 'Paid';",
        "frames": [
          {
            "label": "Read the fee",
            "explanation": "The variable contains an integer amount.",
            "values": [
              {
                "key": "$fee",
                "value": "-1"
              }
            ]
          },
          {
            "label": "Check invalid fee",
            "explanation": "A negative fee fails validation.",
            "values": [
              {
                "key": "$fee < 0",
                "value": "true"
              }
            ]
          },
          {
            "label": "Select branch",
            "explanation": "Only the matching branch runs.",
            "values": [
              {
                "key": "Branch",
                "value": "Invalid"
              },
              {
                "key": "Output",
                "value": "Invalid"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "PHP loops and functions",
    "name": "PHP iteration",
    "visual": "table",
    "inputLabel": "Fee array",
    "cases": [
      {
        "input": "1000, 2000, 3000",
        "code": "<?php\n$fees = [1000, 2000, 3000];\n$sum = 0;\nforeach ($fees as $fee) {\n  $sum += $fee;\n}\necho $sum;",
        "frames": [
          {
            "label": "Initialize accumulator",
            "explanation": "Start the sum at zero.",
            "values": [
              {
                "key": "Array",
                "value": "[1000, 2000, 3000]"
              },
              {
                "key": "$sum",
                "value": "0"
              }
            ]
          },
          {
            "label": "Iteration 1",
            "explanation": "Add the current fee to the previous total.",
            "values": [
              {
                "key": "Current fee",
                "value": "1000"
              },
              {
                "key": "Previous total",
                "value": "0"
              },
              {
                "key": "New total",
                "value": "1000"
              }
            ]
          },
          {
            "label": "Iteration 2",
            "explanation": "Add the current fee to the previous total.",
            "values": [
              {
                "key": "Current fee",
                "value": "2000"
              },
              {
                "key": "Previous total",
                "value": "1000"
              },
              {
                "key": "New total",
                "value": "3000"
              }
            ]
          },
          {
            "label": "Iteration 3",
            "explanation": "Add the current fee to the previous total.",
            "values": [
              {
                "key": "Current fee",
                "value": "3000"
              },
              {
                "key": "Previous total",
                "value": "3000"
              },
              {
                "key": "New total",
                "value": "6000"
              }
            ]
          },
          {
            "label": "Return total",
            "explanation": "The loop has visited every element.",
            "values": [
              {
                "key": "Output",
                "value": "6000 RWF"
              }
            ]
          }
        ]
      },
      {
        "input": "5000, 0",
        "code": "<?php\n$fees = [5000, 0];\n$sum = 0;\nforeach ($fees as $fee) {\n  $sum += $fee;\n}\necho $sum;",
        "frames": [
          {
            "label": "Initialize accumulator",
            "explanation": "Start the sum at zero.",
            "values": [
              {
                "key": "Array",
                "value": "[5000, 0]"
              },
              {
                "key": "$sum",
                "value": "0"
              }
            ]
          },
          {
            "label": "Iteration 1",
            "explanation": "Add the current fee to the previous total.",
            "values": [
              {
                "key": "Current fee",
                "value": "5000"
              },
              {
                "key": "Previous total",
                "value": "0"
              },
              {
                "key": "New total",
                "value": "5000"
              }
            ]
          },
          {
            "label": "Iteration 2",
            "explanation": "Add the current fee to the previous total.",
            "values": [
              {
                "key": "Current fee",
                "value": "0"
              },
              {
                "key": "Previous total",
                "value": "5000"
              },
              {
                "key": "New total",
                "value": "5000"
              }
            ]
          },
          {
            "label": "Return total",
            "explanation": "The loop has visited every element.",
            "values": [
              {
                "key": "Output",
                "value": "5000 RWF"
              }
            ]
          }
        ]
      },
      {
        "input": "Empty array",
        "code": "<?php\n$fees = [];\n$sum = 0;\nforeach ($fees as $fee) {\n  $sum += $fee;\n}\necho $sum;",
        "frames": [
          {
            "label": "Initialize accumulator",
            "explanation": "Start the sum at zero.",
            "values": [
              {
                "key": "Array",
                "value": "[]"
              },
              {
                "key": "$sum",
                "value": "0"
              }
            ]
          },
          {
            "label": "Return total",
            "explanation": "The loop has visited every element.",
            "values": [
              {
                "key": "Output",
                "value": "0 RWF"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "MVC design and PHP frameworks",
    "name": "MVC flow",
    "visual": "architecture",
    "inputLabel": "Request",
    "cases": [
      {
        "input": "Course list",
        "code": "Controller: $courses = $model->all();\nView: foreach ($courses as $course) { /* render */ }",
        "frames": [
          {
            "label": "Controller",
            "explanation": "Accept the list request and ask the model for records.",
            "values": [
              {
                "key": "Request",
                "value": "GET /courses"
              },
              {
                "key": "Action",
                "value": "index()"
              }
            ]
          },
          {
            "label": "Model",
            "explanation": "Return data, without generating presentation.",
            "values": [
              {
                "key": "Records",
                "value": "WEB · PHOTO"
              }
            ]
          },
          {
            "label": "View",
            "explanation": "Render the data received from the controller.",
            "values": [
              {
                "key": "Page",
                "value": "Web Development\nPhotography"
              }
            ]
          }
        ]
      },
      {
        "input": "Empty catalog",
        "code": "Controller: $courses = $model->all();\nView: foreach ($courses as $course) { /* render */ }",
        "frames": [
          {
            "label": "Controller",
            "explanation": "Accept the list request and ask the model for records.",
            "values": [
              {
                "key": "Request",
                "value": "GET /courses"
              },
              {
                "key": "Action",
                "value": "index()"
              }
            ]
          },
          {
            "label": "Model",
            "explanation": "Return data, without generating presentation.",
            "values": [
              {
                "key": "Records",
                "value": "[]"
              }
            ]
          },
          {
            "label": "View",
            "explanation": "Render the data received from the controller.",
            "values": [
              {
                "key": "Page",
                "value": "No courses available"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Servlets, containers and MVC",
    "name": "Servlet controller",
    "visual": "network",
    "inputLabel": "HTTP method",
    "cases": [
      {
        "input": "GET",
        "code": "@WebServlet(\"/course\")\nclass CourseServlet extends HttpServlet { /* doGet / doPost */ }",
        "frames": [
          {
            "label": "Client sends request",
            "explanation": "The HTTP method determines the servlet handler.",
            "values": [
              {
                "key": "Request",
                "value": "GET /course"
              }
            ]
          },
          {
            "label": "Container maps route",
            "explanation": "The web container resolves the registered servlet.",
            "values": [
              {
                "key": "Mapping",
                "value": "/course → CourseServlet"
              },
              {
                "key": "Handler",
                "value": "doGet()"
              }
            ]
          },
          {
            "label": "Servlet response",
            "explanation": "The selected handler produces the response.",
            "values": [
              {
                "key": "Response",
                "value": "Course details"
              },
              {
                "key": "Status",
                "value": "200 OK"
              }
            ]
          }
        ]
      },
      {
        "input": "POST",
        "code": "@WebServlet(\"/course\")\nclass CourseServlet extends HttpServlet { /* doGet / doPost */ }",
        "frames": [
          {
            "label": "Client sends request",
            "explanation": "The HTTP method determines the servlet handler.",
            "values": [
              {
                "key": "Request",
                "value": "POST /course"
              }
            ]
          },
          {
            "label": "Container maps route",
            "explanation": "The web container resolves the registered servlet.",
            "values": [
              {
                "key": "Mapping",
                "value": "/course → CourseServlet"
              },
              {
                "key": "Handler",
                "value": "doPost()"
              }
            ]
          },
          {
            "label": "Servlet response",
            "explanation": "The selected handler produces the response.",
            "values": [
              {
                "key": "Response",
                "value": "Submission received"
              },
              {
                "key": "Status",
                "value": "200 OK"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Servlet lifecycle and configuration",
    "name": "Servlet lifecycle",
    "visual": "timeline",
    "inputLabel": "Request count",
    "cases": [
      {
        "input": "One request",
        "code": "init();\nservice(request, response); // called per request\ndestroy();",
        "frames": [
          {
            "label": "Initialize once",
            "explanation": "The container initializes a servlet instance before serving requests.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Request 1",
            "explanation": "The same instance handles another request; avoid shared request state.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "1"
              },
              {
                "key": "destroy calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Remove instance",
            "explanation": "The container invokes destroy when taking the instance out of service.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "1"
              },
              {
                "key": "destroy calls",
                "value": "1"
              }
            ]
          }
        ]
      },
      {
        "input": "Three requests",
        "code": "init();\nservice(request, response); // called per request\ndestroy();",
        "frames": [
          {
            "label": "Initialize once",
            "explanation": "The container initializes a servlet instance before serving requests.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Request 1",
            "explanation": "The same instance handles another request; avoid shared request state.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "1"
              },
              {
                "key": "destroy calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Request 2",
            "explanation": "The same instance handles another request; avoid shared request state.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "2"
              },
              {
                "key": "destroy calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Request 3",
            "explanation": "The same instance handles another request; avoid shared request state.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "3"
              },
              {
                "key": "destroy calls",
                "value": "0"
              }
            ]
          },
          {
            "label": "Remove instance",
            "explanation": "The container invokes destroy when taking the instance out of service.",
            "values": [
              {
                "key": "init calls",
                "value": "1"
              },
              {
                "key": "service calls",
                "value": "3"
              },
              {
                "key": "destroy calls",
                "value": "1"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "HTTP requests, forms and responses",
    "name": "Servlet form request",
    "visual": "branch",
    "inputLabel": "Submitted code",
    "cases": [
      {
        "input": "WEB",
        "code": "String code = req.getParameter(\"code\");\nif (code == null || code.isBlank()) {\n  res.setStatus(400); return;\n}\nres.getWriter().print(\"Requested: \" + code);",
        "frames": [
          {
            "label": "Read input",
            "explanation": "Read a named parameter from the request.",
            "values": [
              {
                "key": "Request",
                "value": "GET /course?code=WEB"
              },
              {
                "key": "code",
                "value": "WEB"
              }
            ]
          },
          {
            "label": "Validate",
            "explanation": "A missing code must be rejected.",
            "values": [
              {
                "key": "Valid",
                "value": "true"
              }
            ]
          },
          {
            "label": "Return response",
            "explanation": "Return the appropriate HTTP status and body.",
            "values": [
              {
                "key": "Status",
                "value": "200 OK"
              },
              {
                "key": "Body",
                "value": "Requested: WEB"
              }
            ]
          }
        ]
      },
      {
        "input": "Missing parameter",
        "code": "String code = req.getParameter(\"code\");\nif (code == null || code.isBlank()) {\n  res.setStatus(400); return;\n}\nres.getWriter().print(\"Requested: \" + code);",
        "frames": [
          {
            "label": "Read input",
            "explanation": "Read a named parameter from the request.",
            "values": [
              {
                "key": "Request",
                "value": "GET /course"
              },
              {
                "key": "code",
                "value": "null"
              }
            ]
          },
          {
            "label": "Validate",
            "explanation": "A missing code must be rejected.",
            "values": [
              {
                "key": "Valid",
                "value": "false"
              }
            ]
          },
          {
            "label": "Return response",
            "explanation": "Return the appropriate HTTP status and body.",
            "values": [
              {
                "key": "Status",
                "value": "400 Bad Request"
              },
              {
                "key": "Body",
                "value": "Course code required"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "JDBC architecture and database queries",
    "name": "JDBC query",
    "visual": "table",
    "inputLabel": "Lookup code",
    "cases": [
      {
        "input": "WEB",
        "code": "PreparedStatement ps = conn.prepareStatement(\n  \"SELECT title FROM courses WHERE code = ?\");\nps.setString(1, \"WEB\");\nResultSet rs = ps.executeQuery();",
        "frames": [
          {
            "label": "Prepare SQL with placeholder",
            "explanation": "The statement structure is separate from user input.",
            "values": [
              {
                "key": "SQL",
                "value": "SELECT title FROM courses WHERE code = ?"
              },
              {
                "key": "Table",
                "value": "WEB | Web Development\nPHOTO | Photography"
              }
            ]
          },
          {
            "label": "Bind course code",
            "explanation": "Bind the code as a parameter, not executable SQL.",
            "values": [
              {
                "key": "Parameter 1",
                "value": "WEB"
              }
            ]
          },
          {
            "label": "Read ResultSet",
            "explanation": "Only matching records are returned.",
            "values": [
              {
                "key": "Rows",
                "value": "1"
              },
              {
                "key": "Result",
                "value": "Web Development"
              }
            ]
          }
        ]
      },
      {
        "input": "PHOTO",
        "code": "PreparedStatement ps = conn.prepareStatement(\n  \"SELECT title FROM courses WHERE code = ?\");\nps.setString(1, \"PHOTO\");\nResultSet rs = ps.executeQuery();",
        "frames": [
          {
            "label": "Prepare SQL with placeholder",
            "explanation": "The statement structure is separate from user input.",
            "values": [
              {
                "key": "SQL",
                "value": "SELECT title FROM courses WHERE code = ?"
              },
              {
                "key": "Table",
                "value": "WEB | Web Development\nPHOTO | Photography"
              }
            ]
          },
          {
            "label": "Bind course code",
            "explanation": "Bind the code as a parameter, not executable SQL.",
            "values": [
              {
                "key": "Parameter 1",
                "value": "PHOTO"
              }
            ]
          },
          {
            "label": "Read ResultSet",
            "explanation": "Only matching records are returned.",
            "values": [
              {
                "key": "Rows",
                "value": "1"
              },
              {
                "key": "Result",
                "value": "Photography"
              }
            ]
          }
        ]
      },
      {
        "input": "UNKNOWN",
        "code": "PreparedStatement ps = conn.prepareStatement(\n  \"SELECT title FROM courses WHERE code = ?\");\nps.setString(1, \"UNKNOWN\");\nResultSet rs = ps.executeQuery();",
        "frames": [
          {
            "label": "Prepare SQL with placeholder",
            "explanation": "The statement structure is separate from user input.",
            "values": [
              {
                "key": "SQL",
                "value": "SELECT title FROM courses WHERE code = ?"
              },
              {
                "key": "Table",
                "value": "WEB | Web Development\nPHOTO | Photography"
              }
            ]
          },
          {
            "label": "Bind course code",
            "explanation": "Bind the code as a parameter, not executable SQL.",
            "values": [
              {
                "key": "Parameter 1",
                "value": "UNKNOWN"
              }
            ]
          },
          {
            "label": "Read ResultSet",
            "explanation": "Only matching records are returned.",
            "values": [
              {
                "key": "Rows",
                "value": "0"
              },
              {
                "key": "Result",
                "value": "No matching course"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Passing control and data between pages",
    "name": "Forwarding a request",
    "visual": "architecture",
    "inputLabel": "Dispatch type",
    "cases": [
      {
        "input": "Forward",
        "code": "req.setAttribute(\"courseTitle\", \"Web Development\");\nreq.getRequestDispatcher(\"/WEB-INF/course.jsp\").forward(req,res);",
        "frames": [
          {
            "label": "Set request attribute",
            "explanation": "The title exists in the current request scope.",
            "values": [
              {
                "key": "Request ID",
                "value": "A"
              },
              {
                "key": "courseTitle",
                "value": "Web Development"
              }
            ]
          },
          {
            "label": "Forward on server",
            "explanation": "Forward keeps the request; redirect asks the browser for another request.",
            "values": [
              {
                "key": "Request ID",
                "value": "A"
              },
              {
                "key": "Browser request count",
                "value": "1"
              }
            ]
          },
          {
            "label": "View reads attribute",
            "explanation": "The original attribute is available only in the same request unless explicitly carried over.",
            "values": [
              {
                "key": "courseTitle",
                "value": "Web Development"
              }
            ]
          }
        ]
      },
      {
        "input": "Redirect",
        "code": "req.setAttribute(\"courseTitle\", \"Web Development\");\nres.sendRedirect(\"/course\");",
        "frames": [
          {
            "label": "Set request attribute",
            "explanation": "The title exists in the current request scope.",
            "values": [
              {
                "key": "Request ID",
                "value": "A"
              },
              {
                "key": "courseTitle",
                "value": "Web Development"
              }
            ]
          },
          {
            "label": "Send redirect",
            "explanation": "Forward keeps the request; redirect asks the browser for another request.",
            "values": [
              {
                "key": "Request ID",
                "value": "B"
              },
              {
                "key": "Browser request count",
                "value": "2"
              }
            ]
          },
          {
            "label": "View reads attribute",
            "explanation": "The original attribute is available only in the same request unless explicitly carried over.",
            "values": [
              {
                "key": "courseTitle",
                "value": "null"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "JSP and dynamic content generation",
    "name": "JSP translation",
    "visual": "timeline",
    "inputLabel": "JSP state",
    "cases": [
      {
        "input": "First request",
        "code": "<h1>Courses</h1>\n<p><%= 2 + 3 %></p>",
        "frames": [
          {
            "label": "Receive request",
            "explanation": "The client asks for a JSP resource.",
            "values": [
              {
                "key": "Path",
                "value": "/courses.jsp"
              }
            ]
          },
          {
            "label": "Translate",
            "explanation": "Generate servlet source from the JSP.",
            "values": [
              {
                "key": "Artifact",
                "value": "courses_jsp.java"
              }
            ]
          },
          {
            "label": "Compile",
            "explanation": "Compile the generated servlet.",
            "values": [
              {
                "key": "Artifact",
                "value": "courses_jsp.class"
              }
            ]
          },
          {
            "label": "Execute and render",
            "explanation": "The servlet writes HTML to the response.",
            "values": [
              {
                "key": "HTML",
                "value": "<h1>Courses</h1><p>5</p>"
              },
              {
                "key": "Browser",
                "value": "Courses · 5"
              }
            ]
          }
        ]
      },
      {
        "input": "Already compiled",
        "code": "<h1>Courses</h1>\n<p><%= 2 + 3 %></p>",
        "frames": [
          {
            "label": "Receive request",
            "explanation": "The client asks for a JSP resource.",
            "values": [
              {
                "key": "Path",
                "value": "/courses.jsp"
              }
            ]
          },
          {
            "label": "Reuse servlet",
            "explanation": "The current compiled servlet can serve the request.",
            "values": [
              {
                "key": "Artifact",
                "value": "courses_jsp.class (cached)"
              }
            ]
          },
          {
            "label": "Execute and render",
            "explanation": "The servlet writes HTML to the response.",
            "values": [
              {
                "key": "HTML",
                "value": "<h1>Courses</h1><p>5</p>"
              },
              {
                "key": "Browser",
                "value": "Courses · 5"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Scripting elements and directives",
    "name": "JSP scripting",
    "visual": "trace",
    "inputLabel": "Expression",
    "cases": [
      {
        "input": "2 + 3",
        "code": "<%@ page contentType=\"text/html;charset=UTF-8\" %>\n<p>Result: <%= 2 + 3 %></p>",
        "frames": [
          {
            "label": "Page directive",
            "explanation": "Set how the response is interpreted.",
            "values": [
              {
                "key": "Content-Type",
                "value": "text/html;charset=UTF-8"
              }
            ]
          },
          {
            "label": "Evaluate JSP expression",
            "explanation": "The server evaluates the expression rather than sending Java source.",
            "values": [
              {
                "key": "Expression",
                "value": "2 + 3"
              },
              {
                "key": "Value",
                "value": "5"
              }
            ]
          },
          {
            "label": "Render generated markup",
            "explanation": "The client receives plain HTML.",
            "values": [
              {
                "key": "HTML",
                "value": "<p>Result: 5</p>"
              }
            ]
          }
        ]
      },
      {
        "input": "8 * 4",
        "code": "<%@ page contentType=\"text/html;charset=UTF-8\" %>\n<p>Result: <%= 8 * 4 %></p>",
        "frames": [
          {
            "label": "Page directive",
            "explanation": "Set how the response is interpreted.",
            "values": [
              {
                "key": "Content-Type",
                "value": "text/html;charset=UTF-8"
              }
            ]
          },
          {
            "label": "Evaluate JSP expression",
            "explanation": "The server evaluates the expression rather than sending Java source.",
            "values": [
              {
                "key": "Expression",
                "value": "8 * 4"
              },
              {
                "key": "Value",
                "value": "32"
              }
            ]
          },
          {
            "label": "Render generated markup",
            "explanation": "The client receives plain HTML.",
            "values": [
              {
                "key": "HTML",
                "value": "<p>Result: 32</p>"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Implicit objects, attributes and conditions",
    "name": "JSP scopes and conditions",
    "visual": "branch",
    "inputLabel": "Availability flag",
    "cases": [
      {
        "input": "true",
        "code": "req.setAttribute(\"available\", true);\n<c:if test=\"${available}\">Course available</c:if>",
        "frames": [
          {
            "label": "Set request scope",
            "explanation": "Place a Boolean value in the request.",
            "values": [
              {
                "key": "available",
                "value": "true"
              }
            ]
          },
          {
            "label": "Evaluate tag condition",
            "explanation": "The conditional body appears only when the expression is true.",
            "values": [
              {
                "key": "Test result",
                "value": "true"
              }
            ]
          },
          {
            "label": "Render view",
            "explanation": "Observe how the view changes with the Boolean value.",
            "values": [
              {
                "key": "Page",
                "value": "Course available"
              }
            ]
          }
        ]
      },
      {
        "input": "false",
        "code": "req.setAttribute(\"available\", false);\n<c:if test=\"${available}\">Course available</c:if>",
        "frames": [
          {
            "label": "Set request scope",
            "explanation": "Place a Boolean value in the request.",
            "values": [
              {
                "key": "available",
                "value": "false"
              }
            ]
          },
          {
            "label": "Evaluate tag condition",
            "explanation": "The conditional body appears only when the expression is true.",
            "values": [
              {
                "key": "Test result",
                "value": "false"
              }
            ]
          },
          {
            "label": "Render view",
            "explanation": "Observe how the view changes with the Boolean value.",
            "values": [
              {
                "key": "Page",
                "value": "Conditional message hidden"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Error handling and debugging",
    "name": "JSP error handling",
    "visual": "terminal",
    "inputLabel": "Request outcome",
    "cases": [
      {
        "input": "Success",
        "code": "<%@ page errorPage=\"error.jsp\" %>\n// error.jsp: <%@ page isErrorPage=\"true\" %>",
        "frames": [
          {
            "label": "Execute JSP",
            "explanation": "Run server-side view processing.",
            "values": [
              {
                "key": "Result",
                "value": "Normal execution"
              }
            ]
          },
          {
            "label": "Select response",
            "explanation": "Normal execution renders the page; a controlled failure uses the error page.",
            "values": [
              {
                "key": "Destination",
                "value": "course.jsp"
              },
              {
                "key": "Server log",
                "value": "Request handled"
              }
            ]
          },
          {
            "label": "Safe user message",
            "explanation": "Do not expose internal exception details to users.",
            "values": [
              {
                "key": "Browser",
                "value": "Course details"
              }
            ]
          }
        ]
      },
      {
        "input": "Exception",
        "code": "<%@ page errorPage=\"error.jsp\" %>\n// error.jsp: <%@ page isErrorPage=\"true\" %>",
        "frames": [
          {
            "label": "Execute JSP",
            "explanation": "Run server-side view processing.",
            "values": [
              {
                "key": "Result",
                "value": "Controlled exception"
              }
            ]
          },
          {
            "label": "Select response",
            "explanation": "Normal execution renders the page; a controlled failure uses the error page.",
            "values": [
              {
                "key": "Destination",
                "value": "error.jsp"
              },
              {
                "key": "Server log",
                "value": "Exception recorded privately"
              }
            ]
          },
          {
            "label": "Safe user message",
            "explanation": "Do not expose internal exception details to users.",
            "values": [
              {
                "key": "Browser",
                "value": "Unable to load the page. Please try again."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Spring overview and design principles",
    "name": "Spring dependency injection",
    "visual": "architecture",
    "inputLabel": "Injected service",
    "cases": [
      {
        "input": "Repository service",
        "code": "class CourseController {\n  private final CourseService service;\n  CourseController(CourseService service) { this.service = service; }\n}",
        "frames": [
          {
            "label": "Choose implementation",
            "explanation": "Both implementations conform to the same service contract.",
            "values": [
              {
                "key": "CourseService",
                "value": "Repository service"
              }
            ]
          },
          {
            "label": "Constructor injection",
            "explanation": "The controller receives its dependency rather than constructing it.",
            "values": [
              {
                "key": "Controller.service",
                "value": "Repository service"
              }
            ]
          },
          {
            "label": "Invoke service",
            "explanation": "The same controller can be tested with a substitute.",
            "values": [
              {
                "key": "Call",
                "value": "service.list()"
              },
              {
                "key": "Result",
                "value": "Web Development · Photography"
              }
            ]
          }
        ]
      },
      {
        "input": "Test service",
        "code": "class CourseController {\n  private final CourseService service;\n  CourseController(CourseService service) { this.service = service; }\n}",
        "frames": [
          {
            "label": "Choose implementation",
            "explanation": "Both implementations conform to the same service contract.",
            "values": [
              {
                "key": "CourseService",
                "value": "Test service"
              }
            ]
          },
          {
            "label": "Constructor injection",
            "explanation": "The controller receives its dependency rather than constructing it.",
            "values": [
              {
                "key": "Controller.service",
                "value": "Test service"
              }
            ]
          },
          {
            "label": "Invoke service",
            "explanation": "The same controller can be tested with a substitute.",
            "values": [
              {
                "key": "Call",
                "value": "service.list()"
              },
              {
                "key": "Result",
                "value": "Fixture course"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Spring MVC request processing",
    "name": "Spring MVC routing",
    "visual": "network",
    "inputLabel": "Request path",
    "cases": [
      {
        "input": "/courses",
        "code": "DispatcherServlet → HandlerMapping\n@GetMapping(\"/courses\") → CourseController\nViewResolver → courses",
        "frames": [
          {
            "label": "Front controller",
            "explanation": "DispatcherServlet receives the incoming request.",
            "values": [
              {
                "key": "GET",
                "value": "/courses"
              }
            ]
          },
          {
            "label": "Handler mapping",
            "explanation": "Find a controller whose mapping matches the path.",
            "values": [
              {
                "key": "Handler",
                "value": "CourseController"
              }
            ]
          },
          {
            "label": "Model and view",
            "explanation": "The controller supplies data and a logical view name.",
            "values": [
              {
                "key": "Model",
                "value": "course list"
              },
              {
                "key": "View name",
                "value": "courses"
              }
            ]
          },
          {
            "label": "Resolve and render",
            "explanation": "Resolve the configured template.",
            "values": [
              {
                "key": "HTTP",
                "value": "200 OK"
              },
              {
                "key": "View",
                "value": "courses"
              }
            ]
          }
        ]
      },
      {
        "input": "/unknown",
        "code": "DispatcherServlet → HandlerMapping\n@GetMapping(\"/courses\") → CourseController\nViewResolver → courses",
        "frames": [
          {
            "label": "Front controller",
            "explanation": "DispatcherServlet receives the incoming request.",
            "values": [
              {
                "key": "GET",
                "value": "/unknown"
              }
            ]
          },
          {
            "label": "Handler mapping",
            "explanation": "Find a controller whose mapping matches the path.",
            "values": [
              {
                "key": "Handler",
                "value": "No matching handler"
              }
            ]
          },
          {
            "label": "Unmapped route",
            "explanation": "No controller matches the requested URL.",
            "values": [
              {
                "key": "HTTP",
                "value": "404 Not Found"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Controllers, handler methods and models",
    "name": "Spring controller",
    "visual": "trace",
    "inputLabel": "Course message",
    "cases": [
      {
        "input": "Welcome to BRAF",
        "code": "@GetMapping(\"/courses\")\nString courses(Model model) {\n  model.addAttribute(\"message\", \"Welcome to BRAF\");\n  return \"courses\";\n}",
        "frames": [
          {
            "label": "Route handler",
            "explanation": "The annotation maps GET /courses to this method.",
            "values": [
              {
                "key": "Handler",
                "value": "courses()"
              }
            ]
          },
          {
            "label": "Populate model",
            "explanation": "Add a named attribute to the model.",
            "values": [
              {
                "key": "message",
                "value": "Welcome to BRAF"
              }
            ]
          },
          {
            "label": "Return view name",
            "explanation": "The configured view renders the model attribute.",
            "values": [
              {
                "key": "View",
                "value": "courses"
              },
              {
                "key": "Browser",
                "value": "Welcome to BRAF"
              }
            ]
          }
        ]
      },
      {
        "input": "Learn Java",
        "code": "@GetMapping(\"/courses\")\nString courses(Model model) {\n  model.addAttribute(\"message\", \"Learn Java\");\n  return \"courses\";\n}",
        "frames": [
          {
            "label": "Route handler",
            "explanation": "The annotation maps GET /courses to this method.",
            "values": [
              {
                "key": "Handler",
                "value": "courses()"
              }
            ]
          },
          {
            "label": "Populate model",
            "explanation": "Add a named attribute to the model.",
            "values": [
              {
                "key": "message",
                "value": "Learn Java"
              }
            ]
          },
          {
            "label": "Return view name",
            "explanation": "The configured view renders the model attribute.",
            "values": [
              {
                "key": "View",
                "value": "courses"
              },
              {
                "key": "Browser",
                "value": "Learn Java"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Form processing and exception handling",
    "name": "Spring form validation",
    "visual": "branch",
    "inputLabel": "Form input",
    "cases": [
      {
        "input": "Fixture Learner",
        "code": "if (name.isBlank() || !code.equals(\"WEB\")) {\n  return \"register\"; // validation error\n}\nreturn \"result\";",
        "frames": [
          {
            "label": "Submit form",
            "explanation": "The browser posts the fields.",
            "values": [
              {
                "key": "name",
                "value": "Fixture Learner"
              },
              {
                "key": "code",
                "value": "WEB"
              }
            ]
          },
          {
            "label": "Validate server-side",
            "explanation": "Reject blank input even if browser checks were bypassed.",
            "values": [
              {
                "key": "name.isBlank()",
                "value": "false"
              }
            ]
          },
          {
            "label": "Choose result",
            "explanation": "The controller returns a validation error or success view.",
            "values": [
              {
                "key": "HTTP",
                "value": "200"
              },
              {
                "key": "View",
                "value": "Input accepted"
              }
            ]
          }
        ]
      },
      {
        "input": "Blank name",
        "code": "if (name.isBlank() || !code.equals(\"WEB\")) {\n  return \"register\"; // validation error\n}\nreturn \"result\";",
        "frames": [
          {
            "label": "Submit form",
            "explanation": "The browser posts the fields.",
            "values": [
              {
                "key": "name",
                "value": "(empty)"
              },
              {
                "key": "code",
                "value": "WEB"
              }
            ]
          },
          {
            "label": "Validate server-side",
            "explanation": "Reject blank input even if browser checks were bypassed.",
            "values": [
              {
                "key": "name.isBlank()",
                "value": "true"
              }
            ]
          },
          {
            "label": "Choose result",
            "explanation": "The controller returns a validation error or success view.",
            "values": [
              {
                "key": "HTTP",
                "value": "400"
              },
              {
                "key": "View",
                "value": "Enter a fictional name"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Web server configuration and Spring applications",
    "name": "Development server",
    "visual": "terminal",
    "inputLabel": "Runtime",
    "cases": [
      {
        "input": "PHP",
        "code": "php -S 127.0.0.1:8001",
        "frames": [
          {
            "label": "Select runtime",
            "explanation": "The runtime must match the application technology.",
            "values": [
              {
                "key": "Runtime",
                "value": "PHP interpreter"
              },
              {
                "key": "Port",
                "value": "8001"
              }
            ]
          },
          {
            "label": "Start development server",
            "explanation": "A local process listens for HTTP requests.",
            "values": [
              {
                "key": "Console",
                "value": "Listening on 127.0.0.1:8001"
              }
            ]
          },
          {
            "label": "Check browser response",
            "explanation": "A local HTTP request reaches the matching application.",
            "values": [
              {
                "key": "URL",
                "value": "http://127.0.0.1:8001"
              },
              {
                "key": "Response",
                "value": "200 OK (simulated)"
              }
            ]
          }
        ]
      },
      {
        "input": "Java",
        "code": "java -jar braf-spring-1.0.0.jar",
        "frames": [
          {
            "label": "Select runtime",
            "explanation": "The runtime must match the application technology.",
            "values": [
              {
                "key": "Runtime",
                "value": "JDK / Java server"
              },
              {
                "key": "Port",
                "value": "8004"
              }
            ]
          },
          {
            "label": "Start development server",
            "explanation": "A local process listens for HTTP requests.",
            "values": [
              {
                "key": "Console",
                "value": "Listening on 127.0.0.1:8004"
              }
            ]
          },
          {
            "label": "Check browser response",
            "explanation": "A local HTTP request reaches the matching application.",
            "values": [
              {
                "key": "URL",
                "value": "http://127.0.0.1:8004/register"
              },
              {
                "key": "Response",
                "value": "200 OK (simulated)"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Introduction to Django and architecture",
    "name": "Django MTV architecture",
    "visual": "architecture",
    "inputLabel": "Catalog state",
    "cases": [
      {
        "input": "Two records",
        "code": "urlpatterns = [path('courses/', course_list)]\nreturn render(request, 'courses/list.html', {'courses': Course.objects.all()})",
        "frames": [
          {
            "label": "URL dispatch",
            "explanation": "Django routes the path to a view.",
            "values": [
              {
                "key": "URL",
                "value": "/courses/"
              },
              {
                "key": "View",
                "value": "course_list"
              }
            ]
          },
          {
            "label": "Model query",
            "explanation": "The ORM retrieves records without producing HTML.",
            "values": [
              {
                "key": "Records",
                "value": "WEB · PHOTO"
              }
            ]
          },
          {
            "label": "Template rendering",
            "explanation": "The view passes records to the template, which handles presentation.",
            "values": [
              {
                "key": "Context",
                "value": "courses"
              },
              {
                "key": "Page",
                "value": "Web Development\nPhotography"
              }
            ]
          }
        ]
      },
      {
        "input": "Empty catalog",
        "code": "urlpatterns = [path('courses/', course_list)]\nreturn render(request, 'courses/list.html', {'courses': Course.objects.all()})",
        "frames": [
          {
            "label": "URL dispatch",
            "explanation": "Django routes the path to a view.",
            "values": [
              {
                "key": "URL",
                "value": "/courses/"
              },
              {
                "key": "View",
                "value": "course_list"
              }
            ]
          },
          {
            "label": "Model query",
            "explanation": "The ORM retrieves records without producing HTML.",
            "values": [
              {
                "key": "Records",
                "value": "[]"
              }
            ]
          },
          {
            "label": "Template rendering",
            "explanation": "The view passes records to the template, which handles presentation.",
            "values": [
              {
                "key": "Context",
                "value": "courses"
              },
              {
                "key": "Page",
                "value": "No courses"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Django models and database backends",
    "name": "Django models and migrations",
    "visual": "table",
    "inputLabel": "Model change",
    "cases": [
      {
        "input": "Create Course",
        "code": "class Course(models.Model):\n    title = models.CharField(max_length=150)\n    fee = models.PositiveIntegerField(default=0)\npython manage.py makemigrations\npython manage.py migrate",
        "frames": [
          {
            "label": "Define model",
            "explanation": "Declare model fields and types.",
            "values": [
              {
                "key": "Schema change",
                "value": "Create courses table"
              }
            ]
          },
          {
            "label": "Generate migration",
            "explanation": "Create a migration describing the schema changes.",
            "values": [
              {
                "key": "Migration",
                "value": "0001_initial"
              }
            ]
          },
          {
            "label": "Apply migration",
            "explanation": "Update database structure.",
            "values": [
              {
                "key": "Database",
                "value": "id | title | fee"
              }
            ]
          },
          {
            "label": "Inspect record",
            "explanation": "The schema now supports storing an integer fee.",
            "values": [
              {
                "key": "Row",
                "value": "1 | Web Development | 0"
              }
            ]
          }
        ]
      },
      {
        "input": "Add fee field",
        "code": "class Course(models.Model):\n    title = models.CharField(max_length=150)\n    fee = models.PositiveIntegerField(default=0)\npython manage.py makemigrations\npython manage.py migrate",
        "frames": [
          {
            "label": "Define model",
            "explanation": "Declare model fields and types.",
            "values": [
              {
                "key": "Schema change",
                "value": "Add integer fee, default 0"
              }
            ]
          },
          {
            "label": "Generate migration",
            "explanation": "Create a migration describing the schema changes.",
            "values": [
              {
                "key": "Migration",
                "value": "0002_course_fee"
              }
            ]
          },
          {
            "label": "Apply migration",
            "explanation": "Update database structure.",
            "values": [
              {
                "key": "Database",
                "value": "Existing title rows gain fee=0"
              }
            ]
          },
          {
            "label": "Inspect record",
            "explanation": "The schema now supports storing an integer fee.",
            "values": [
              {
                "key": "Row",
                "value": "1 | Web Development | 0"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Django URLs, views and templates",
    "name": "Django catalog rendering",
    "visual": "browser",
    "inputLabel": "Database content",
    "cases": [
      {
        "input": "Two courses",
        "code": "{% for course in courses %}\n  <p>{{ course.title }}</p>\n{% empty %}\n  <p>No courses</p>\n{% endfor %}",
        "frames": [
          {
            "label": "Query model",
            "explanation": "The view retrieves records.",
            "values": [
              {
                "key": "Query",
                "value": "Course.objects.all()"
              },
              {
                "key": "Rows",
                "value": "2"
              }
            ]
          },
          {
            "label": "Render template",
            "explanation": "The loop runs for each record or the empty branch is used.",
            "values": [
              {
                "key": "Branch",
                "value": "for"
              }
            ]
          },
          {
            "label": "Inspect rendered page",
            "explanation": "The HTML reflects the actual context data.",
            "values": [
              {
                "key": "Browser",
                "value": "Web Development\nPhotography"
              }
            ]
          }
        ]
      },
      {
        "input": "No courses",
        "code": "{% for course in courses %}\n  <p>{{ course.title }}</p>\n{% empty %}\n  <p>No courses</p>\n{% endfor %}",
        "frames": [
          {
            "label": "Query model",
            "explanation": "The view retrieves records.",
            "values": [
              {
                "key": "Query",
                "value": "Course.objects.all()"
              },
              {
                "key": "Rows",
                "value": "0"
              }
            ]
          },
          {
            "label": "Render template",
            "explanation": "The loop runs for each record or the empty branch is used.",
            "values": [
              {
                "key": "Branch",
                "value": "empty"
              }
            ]
          },
          {
            "label": "Inspect rendered page",
            "explanation": "The HTML reflects the actual context data.",
            "values": [
              {
                "key": "Browser",
                "value": "No courses"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "title": "Application testing and capstone",
    "name": "Application acceptance",
    "visual": "tests",
    "inputLabel": "Build result",
    "cases": [
      {
        "input": "All checks pass",
        "code": "GET /courses/ → expect 200 and list\nEmpty database → expect empty message\nGET /missing/ → expect 404\nInvalid input → expect rejection",
        "frames": [
          {
            "label": "Normal catalog",
            "explanation": "Check the expected titles and HTTP response.",
            "values": [
              {
                "key": "Expected",
                "value": "200 · titles"
              },
              {
                "key": "Actual",
                "value": "200 · titles"
              },
              {
                "key": "Result",
                "value": "PASS"
              }
            ]
          },
          {
            "label": "Empty database",
            "explanation": "A missing empty state must fail the test.",
            "values": [
              {
                "key": "Expected",
                "value": "No courses"
              },
              {
                "key": "Actual",
                "value": "No courses"
              },
              {
                "key": "Result",
                "value": "PASS"
              }
            ]
          },
          {
            "label": "Unknown route and validation",
            "explanation": "Check status codes for missing paths and invalid input.",
            "values": [
              {
                "key": "404 test",
                "value": "PASS"
              },
              {
                "key": "Validation test",
                "value": "PASS"
              }
            ]
          },
          {
            "label": "Acceptance report",
            "explanation": "A failure is a reproducible defect, not a passing release.",
            "values": [
              {
                "key": "Passed",
                "value": "4 / 4"
              },
              {
                "key": "Release",
                "value": "Ready for review"
              }
            ]
          }
        ]
      },
      {
        "input": "Empty-state bug",
        "code": "GET /courses/ → expect 200 and list\nEmpty database → expect empty message\nGET /missing/ → expect 404\nInvalid input → expect rejection",
        "frames": [
          {
            "label": "Normal catalog",
            "explanation": "Check the expected titles and HTTP response.",
            "values": [
              {
                "key": "Expected",
                "value": "200 · titles"
              },
              {
                "key": "Actual",
                "value": "200 · titles"
              },
              {
                "key": "Result",
                "value": "PASS"
              }
            ]
          },
          {
            "label": "Empty database",
            "explanation": "A missing empty state must fail the test.",
            "values": [
              {
                "key": "Expected",
                "value": "No courses"
              },
              {
                "key": "Actual",
                "value": "Blank page"
              },
              {
                "key": "Result",
                "value": "FAIL"
              }
            ]
          },
          {
            "label": "Unknown route and validation",
            "explanation": "Check status codes for missing paths and invalid input.",
            "values": [
              {
                "key": "404 test",
                "value": "PASS"
              },
              {
                "key": "Validation test",
                "value": "PASS"
              }
            ]
          },
          {
            "label": "Acceptance report",
            "explanation": "A failure is a reproducible defect, not a passing release.",
            "values": [
              {
                "key": "Passed",
                "value": "3 / 4"
              },
              {
                "key": "Release",
                "value": "Fix empty-state bug"
              }
            ]
          }
        ]
      }
    ]
  }
];
export function findWebCourseDemo(lesson:string){return webCourseDemos.find(d=>d.title===lesson);}
