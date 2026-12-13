export type LabQuestion=readonly [string,readonly string[],number,string];
export type VirtualLab={slug:string;category:string;title:string;description:string;theory:string;task:string;questions:readonly LabQuestion[]};
export const virtualLabs:readonly VirtualLab[]=[
  {
    "slug": "logic-gates",
    "category": "Digital electronics",
    "title": "Logic gates and Boolean algebra",
    "description": "Explore AND, OR, XOR, NAND, NOR and NOT gates and their truth tables.",
    "theory": "Logic gates implement Boolean operations on binary inputs. AND requires both inputs to be HIGH, OR requires at least one, and XOR requires exactly one. NAND and NOR invert AND and OR. NOT inverts A and ignores B. Logic levels are abstract 0 and 1, not particular voltages.",
    "task": "Set A=1 and B=0. Compare AND, OR and XOR, then invert the AND result using NAND.",
    "questions": [
      [
        "Which gate produces 1 only when both inputs are 1?",
        [
          "AND",
          "OR",
          "XOR"
        ],
        0,
        "AND requires both inputs to be HIGH."
      ],
      [
        "What is XOR(1,1)?",
        [
          "1",
          "0",
          "Undefined"
        ],
        1,
        "XOR is HIGH when inputs differ."
      ],
      [
        "What is NOT(0)?",
        [
          "0",
          "1",
          "Depends on B"
        ],
        1,
        "NOT inverts its single input."
      ]
    ]
  },
  {
    "slug": "ohms-law",
    "category": "Electrical circuits",
    "title": "Ohm’s law",
    "description": "Adjust voltage and resistance to observe current and electrical power.",
    "theory": "For an ideal ohmic resistor at constant temperature, V = IR. Current I is measured in amperes, voltage V in volts and resistance R in ohms. Power P = VI = I²R. This model assumes an ideal DC supply and fixed positive resistance; real components have power ratings and may heat up.",
    "task": "Set 6 V and 300 Ω, predict current, then double resistance and compare.",
    "questions": [
      [
        "At 6 V and 300 Ω, what is current?",
        [
          "20 mA",
          "2 A",
          "1800 A"
        ],
        0,
        "6/300 = 0.02 A = 20 mA."
      ],
      [
        "At fixed voltage, doubling resistance does what?",
        [
          "Doubles current",
          "Halves current",
          "No effect"
        ],
        1,
        "I is inversely proportional to R."
      ],
      [
        "Which equation gives resistor power?",
        [
          "V/I",
          "V+I",
          "VI"
        ],
        2,
        "Electrical power equals voltage times current."
      ]
    ]
  },
  {
    "slug": "series-parallel",
    "category": "Electrical circuits",
    "title": "Series and parallel circuits",
    "description": "Compare equivalent resistance, branch current and voltage drop.",
    "theory": "In series, the same current flows through both resistors and their resistances add. In parallel, each branch sees the supply voltage and branch currents add. Equivalent resistance is R1R2/(R1+R2) for two parallel resistors. The simulation uses an ideal DC source and positive resistors.",
    "task": "Use equal resistors and compare equivalent resistance in series and parallel.",
    "questions": [
      [
        "Two 100 Ω resistors in series give:",
        [
          "50 Ω",
          "200 Ω",
          "100 Ω"
        ],
        1,
        "Series resistances add."
      ],
      [
        "Two 100 Ω resistors in parallel give:",
        [
          "200 Ω",
          "50 Ω",
          "100 Ω"
        ],
        1,
        "Equal parallel resistors halve resistance."
      ],
      [
        "What is equal across parallel branches?",
        [
          "Current always",
          "Power always",
          "Voltage"
        ],
        2,
        "Parallel branches share both terminal voltages."
      ]
    ]
  },
  {
    "slug": "computer-architecture",
    "category": "Computer fundamentals",
    "title": "CPU, RAM and storage",
    "description": "Follow data from storage into memory, through the CPU and back to storage.",
    "theory": "Storage retains files without power. RAM holds active data and instructions while powered. The CPU executes instructions and updates working data. Saving writes changes to persistent storage. This is a simplified conceptual model; modern computers also use caches, virtual memory and operating-system services.",
    "task": "Open a file, edit it, then simulate power loss before and after saving. Compare outcomes.",
    "questions": [
      [
        "Which component normally loses its contents when power is removed?",
        [
          "SSD",
          "RAM",
          "Read-only firmware"
        ],
        1,
        "Ordinary RAM is volatile."
      ],
      [
        "What does saving normally do?",
        [
          "Writes changes to persistent storage",
          "Switches off the CPU",
          "Deletes RAM"
        ],
        0,
        "Saving retains changes in a file."
      ],
      [
        "Which executes program instructions?",
        [
          "CPU",
          "Monitor",
          "Keyboard"
        ],
        0,
        "The CPU executes machine instructions."
      ]
    ]
  },
  {
    "slug": "networking",
    "category": "Networking",
    "title": "Network packet transmission",
    "description": "Send a simplified message in numbered packets and recover a missing packet.",
    "theory": "Network protocols carry data in packets. Routers forward packets toward destinations. A reliable transport such as TCP can detect missing data and retransmit it; not every network protocol guarantees delivery. The lab abstracts routing, acknowledgements and reassembly and does not model real TCP timing.",
    "task": "Send three packets, deliberately drop packet 2, then retransmit it and observe reassembly.",
    "questions": [
      [
        "What does a router primarily do?",
        [
          "Displays text",
          "Forwards packets",
          "Stores every file permanently"
        ],
        1,
        "Routers forward traffic between networks."
      ],
      [
        "Does every transport protocol guarantee delivery?",
        [
          "Yes",
          "No",
          "Only on Wi-Fi"
        ],
        1,
        "UDP, for example, does not guarantee delivery."
      ],
      [
        "Why retransmit missing data?",
        [
          "To recover lost information",
          "To change the destination",
          "To turn off networking"
        ],
        0,
        "Reliable transport can recover lost data."
      ]
    ]
  },
  {
    "slug": "robotics",
    "category": "Robotics",
    "title": "Sensor and motor control",
    "description": "Explore a virtual distance sensor and an obstacle-avoidance controller.",
    "theory": "A sensor measures the environment. A controller compares the measurement with a programmed threshold and sends an output to an actuator. Here a simulated robot stops when an obstacle is at or below the chosen threshold. Real robots need sensor calibration, braking distance, fail-safe behaviour and supervised testing.",
    "task": "Set the stop threshold to 30 cm and move the virtual obstacle from 60 cm to 20 cm.",
    "questions": [
      [
        "Which component measures distance?",
        [
          "Sensor",
          "Motor",
          "Battery"
        ],
        0,
        "The sensor measures the environment."
      ],
      [
        "What should this model do at or below the stop threshold?",
        [
          "Accelerate",
          "Stop",
          "Ignore the sensor"
        ],
        1,
        "The controller commands STOP."
      ],
      [
        "What converts a control signal into movement?",
        [
          "Actuator",
          "Truth table",
          "Memory card"
        ],
        0,
        "A motor is an actuator."
      ]
    ]
  },
  {
    "slug": "motion",
    "category": "Physics",
    "title": "Motion, forces and energy",
    "description": "Investigate an object accelerating from rest under a constant net force.",
    "theory": "Newton’s second law gives a = F/m. Starting at rest with constant net force and mass, velocity is v = at, displacement s = ½at², and kinetic energy K = ½mv². The ideal model is one-dimensional, ignores friction, and uses nonnegative force. The visual track is scaled to the experiment rather than a physical length.",
    "task": "Compare the acceleration and final velocity for 2 kg and 4 kg under the same force.",
    "questions": [
      [
        "A 2 kg mass under a net force of 6 N accelerates at:",
        [
          "3 m/s²",
          "12 m/s²",
          "0.33 m/s²"
        ],
        0,
        "a = 6/2 = 3 m/s²."
      ],
      [
        "At the same force, doubling mass does what to acceleration?",
        [
          "Doubles it",
          "Halves it",
          "No change"
        ],
        1,
        "Acceleration is inversely proportional to mass."
      ],
      [
        "What is the kinetic energy formula?",
        [
          "mv",
          "½mv²",
          "F/m"
        ],
        1,
        "K = ½mv²."
      ]
    ]
  },
  {
    "slug": "linear-functions",
    "category": "Mathematics",
    "title": "Linear functions and equations",
    "description": "Change slope and intercept and see the graph of y = mx + b.",
    "theory": "A linear function y = mx + b has a constant slope m and y-intercept b. The slope is the change in y divided by the change in x. A positive slope rises left to right, a negative slope falls, and zero slope is horizontal. The graph uses equal x and y units.",
    "task": "Compare y = 2x + 1 with y = −2x + 1 and identify the shared intercept.",
    "questions": [
      [
        "In y=2x+1, what is the slope?",
        [
          "1",
          "2",
          "3"
        ],
        1,
        "The coefficient of x is the slope."
      ],
      [
        "What is y at x=3 for y=2x+1?",
        [
          "6",
          "7",
          "5"
        ],
        1,
        "2×3+1=7."
      ],
      [
        "What does zero slope produce?",
        [
          "Vertical line",
          "Parabola",
          "Horizontal line"
        ],
        2,
        "The output is constant."
      ]
    ]
  },
  {
    "slug": "algorithms",
    "category": "Programming",
    "title": "Sorting algorithms",
    "description": "Step through adjacent comparisons and swaps in bubble sort.",
    "theory": "An algorithm is a finite sequence of instructions. Bubble sort compares neighbouring values and swaps them if they are out of order. Repeated passes place larger values toward the end. This fixed-size demonstration uses n(n−1)/2 comparisons without early exit. It is instructional, not an efficient general-purpose sort.",
    "task": "Step through one complete pass and identify where the largest value ends up.",
    "questions": [
      [
        "Which values does bubble sort compare?",
        [
          "Adjacent values",
          "Only the first and last",
          "Random values"
        ],
        0,
        "Bubble sort compares neighbouring items."
      ],
      [
        "When sorting ascending, swap adjacent values if:",
        [
          "Left is larger",
          "Left is smaller",
          "They are equal"
        ],
        0,
        "Swap if the pair is out of ascending order."
      ],
      [
        "After the first full pass, where is the largest value?",
        [
          "First",
          "Last",
          "Always middle"
        ],
        1,
        "The largest value moves to the end."
      ]
    ]
  }
];
export const bcdLab:VirtualLab={slug:'bcd-decoder',category:'Digital electronics',title:'Binary to 7-segment display',description:'CD4511B decoder and interactive truth table.',theory:'Binary-coded decimal represents one decimal digit using four bits.',task:'Predict and check the segments for the decimal digit 4.',questions:[['What decimal digit is represented by 0100?',['2','4','8'],1,'Only the input of weight 4 is HIGH.'],['Which segments are HIGH for the digit 4?',['a,b,c,d','b,c,f,g','a,d,e,f'],1,'Segments b, c, f and g form the digit 4.'],['What does the CD4511B display for 1010 in normal decoding mode?',['0','A','Blank'],2,'Inputs 10–15 are invalid single-digit BCD codes and blank the display.']]};
export function findLab(slug:string|undefined){return slug===bcdLab.slug?bcdLab:virtualLabs.find(l=>l.slug===slug);}
export type Gate='AND'|'OR'|'XOR'|'NAND'|'NOR'|'NOT';
export const gates:readonly Gate[]=['AND','OR','XOR','NAND','NOR','NOT'];
export function gateOutput(gate:Gate,a:boolean,b:boolean):boolean{
 switch(gate){case 'AND':return a&&b;case 'OR':return a||b;case 'XOR':return a!==b;case 'NAND':return !(a&&b);case 'NOR':return !(a||b);case 'NOT':return !a;}
}
export function circuitValues(v:number,r1:number,r2?:number,parallel=false){
 const resistance=r2===undefined?r1:parallel?r1*r2/(r1+r2):r1+r2;
 const current=v/resistance;
 return {resistance,current,power:v*current,i1:parallel&&r2!==undefined?v/r1:current,i2:r2===undefined?0:parallel?v/r2:current,v1:parallel||r2===undefined?v:current*r1,v2:r2===undefined?0:parallel?v:current*r2};
}
export function motionValues(force:number,mass:number,time:number){const a=force/mass,v=a*time;return {a,v,s:.5*a*time*time,k:.5*mass*v*v};}
export function robotStops(distance:number,threshold:number){return distance<=threshold;}
export type SortFrame={values:number[];pair:number[];message:string};
export function sortFrames(input:readonly number[]):SortFrame[]{
 const values=[...input],frames:SortFrame[]=[{values:[...values],pair:[],message:'Ready to compare adjacent values.'}];
 for(let end=values.length-1;end>0;end--)for(let i=0;i<end;i++){frames.push({values:[...values],pair:[i,i+1],message:'Compare '+values[i]+' and '+values[i+1]+'.'});if(values[i]>values[i+1]){[values[i],values[i+1]]=[values[i+1],values[i]];frames.push({values:[...values],pair:[i,i+1],message:'Swap the out-of-order pair.'});}else frames.push({values:[...values],pair:[i,i+1],message:'Already ordered; keep the pair.'});}
 frames.push({values:[...values],pair:[],message:'Sorting complete.'});return frames;
}
