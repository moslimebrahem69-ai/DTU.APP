// بنك أسئلة مستخرج من ملفات الماتريال في درايف. كل سؤال متسجل من الملف اللي جه منه.
export type BankQuestion = {
  n: number;
  q: string;
  o: string[];
  sec: string;
  /* اختيار من متعدد: رقم الاختيار الصح */
  a?: number;
  /* سؤال بحساب: القيمة الصح، ووحدة القياس، ونسبة السماح */
  num?: { value: number; unit?: string; tol?: number };
  /* سؤال مفتوح: خطوات/إجابة نموذجية من المادة، والطالب يدرّج نفسه */
  model?: string[];
};
export type BankSubject = {
  id: string;
  name: string;
  /* المادة اللي البنك ده بتاعها في كتالوج الفرقة والقسم: البنك بيتعرض جوه
     المادة نفسها جنب اختباراتها، مش في قسم منفصل في آخر صفحة الاختبارات. */
  courseId: string;
  /* الفرقة والقسم اللي المادة دي بتاعتهم: البنك ما بيتعرضش لطالب في فرقة
     تانية، لأن الأسئلة نفسها من شيتات فرقة معينة. */
  yearId: string;
  deptId: string;
  count: number;
  source: string;
  sourceUrl: string;
  note: string;
  questions: BankQuestion[];
};

export const EXAM_BANK: BankSubject[] = [
  {
    "id": "plc-mcq",
    "courseId": "plc",
    "name": "PLC والكلاسيك كنترول",
    "yearId": "year2",
    "deptId": "mechatronics",
    "count": 80,
    "source": "اسئلة MCQ ع PLC.pdf",
    "sourceUrl": "https://drive.google.com/file/d/1D4h2FLzqoCHAaeE-GUC1ZRrkn31rXkLY/view",
    "note": "٨٠ سؤال اختيار من متعدد من ملف الشيت الأصلي. الملف مفيهوش مفتاح إجابات، فالصفحة بتعرض الأسئلة والاختيارات للتدريب من غير ما تدّعي إجابة صحيحة.",
    "questions": [
      {
        "n": 1,
        "q": "What is the primary function of a PLC?",
        "o": [
          "To convert AC power to DC power",
          "To store instructions and implement logic, sequencing, timing, and counting to control machines",
          "To physically move mechanical parts",
          "To generate high-voltage power for motors"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 2,
        "q": "Which component of a PLC contains the processor and memory?",
        "o": [
          "Power Supply",
          "I/O Module",
          "CPU Module",
          "Rack"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 3,
        "q": "What is the typical range of a PLC's scan time?",
        "o": [
          "1 to 200 microseconds",
          "1 to 200 milliseconds",
          "1 to 200 seconds",
          "1 to 200 minutes"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 4,
        "q": "In a PLC scan cycle, what happens immediately after the input image area is updated?",
        "o": [
          "The output image area is updated",
          "The user program is executed",
          "The CPU resets",
          "The power supply is checked"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 5,
        "q": "Which of the following is considered an environmental requirement when selecting a PLC?",
        "o": [
          "Number of I/Os",
          "CPU speed",
          "Dust, vibration, and temperature",
          "Communication protocols"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 6,
        "q": "What does the term \"Sinking\" refer to in digital sensors?",
        "o": [
          "PNP sensor providing a positive voltage",
          "NPN sensor providing a path to ground (0V)",
          "A sensor that requires no power",
          "A sensor that only works with AC current"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 7,
        "q": "In a 3-wire NPN sensor, which wire is typically connected to the PLC input?",
        "o": [
          "Brown wire",
          "Blue wire",
          "Black wire",
          "White wire"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 8,
        "q": "Which PLC programming language is text-based and resembles the \"C\" language?",
        "o": [
          "Ladder Diagram (LD)",
          "Function Block Diagram (FBD)",
          "Sequential Function Chart (SFC)",
          "Structured Text (ST)"
        ],
        "sec": "عام",
      "a": 3
      },
      {
        "n": 9,
        "q": "In a Ladder Diagram, what does a Normally Open (NO) contact do when its associated operand is TRUE?",
        "o": [
          "It opens the circuit and blocks logic flow",
          "It closes the circuit and enables logic flow",
          "It burns out",
          "It has no effect on the circuit"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 10,
        "q": "What is the main difference between a contactor and a relay?",
        "o": [
          "A contactor has power contacts for high currents, while a relay does not",
          "A relay has a coil, but a contactor does not",
          "A contactor only works on DC",
          "There is no difference"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 11,
        "q": "Which component is used to protect a motor from overheating and winding damage?",
        "o": [
          "Contactor",
          "Overload Relay",
          "Timer",
          "Push Button"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 12,
        "q": "A thermal overload relay operates based on the principle of:",
        "o": [
          "Electromagnetic induction",
          "Bimetallic strip bending due to heat",
          "Air pressure",
          "Photoelectric effect"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 13,
        "q": "Which type of timer starts counting when the power is removed from it?",
        "o": [
          "On-Delay Timer",
          "Off-Delay Timer",
          "Air Timer",
          "Mechanical Timer"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 14,
        "q": "In a PNP sensor wiring to a PLC, how are the wires connected?",
        "o": [
          "Brown to (+), Black to Input, Blue to (-)",
          "Brown to (-), Black to Input, Blue to (+)",
          "Brown to Input, Black to (+), Blue to (-)",
          "Brown to (+), Black to (-), Blue to Input"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 15,
        "q": "What does the acronym \"HMI\" stand for in PLC systems?",
        "o": [
          "High Mechanical Interface",
          "Human Machine Interface",
          "Hardware Memory Interface",
          "Hybrid Motor Interface"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 16,
        "q": "Which of the following is a graphical PLC programming language?",
        "o": [
          "Instruction List (IL)",
          "Structured Text (ST)",
          "Ladder Diagram (LD)",
          "None of the above"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 17,
        "q": "In a Ladder Diagram, power flow is considered to go from:",
        "o": [
          "Right rail to Left rail",
          "Left rail to Right rail",
          "Top to Bottom",
          "Bottom to Top"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 18,
        "q": "What is the function of the \"Latch\" in a relay or ladder diagram?",
        "o": [
          "To permanently open the circuit",
          "To keep the circuit energized after the start button is released",
          "To reset the timer",
          "To increase the voltage"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 19,
        "q": "Which of the following is NOT an input device in a PLC system?",
        "o": [
          "Proximity Sensor",
          "Push Button",
          "Motor Starter",
          "Limit Switch"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 20,
        "q": "What is the purpose of the \"Power Supply\" in a PLC?",
        "o": [
          "To provide power to the CPU, I/O modules, and sometimes sensors",
          "To execute the user program",
          "To store the program",
          "To communicate with other PLCs"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 21,
        "q": "In a 3-wire PNP sensor, which wire is typically the negative (0V) connection?",
        "o": [
          "Brown",
          "Black",
          "Blue",
          "White"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 22,
        "q": "What does the instruction \"LD\" stand for in Instruction List (IL) programming?",
        "o": [
          "Load",
          "Logic Delay",
          "Ladder Diagram",
          "Low Data"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 23,
        "q": "The \"Scan Time\" of a PLC consists of which three main steps?",
        "o": [
          "Read inputs, execute program, update outputs",
          "Write inputs, read outputs, reset CPU",
          "Start, Stop, Reset",
          "Power on, Program, Power off"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 24,
        "q": "Which of the following is a type of digital output sensor?",
        "o": [
          "PNP",
          "NPN",
          "Both PNP and NPN",
          "None of the above"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 25,
        "q": "What is the primary purpose of a \"Rack\" in a PLC system?",
        "o": [
          "To house the CPU only",
          "To act as a bus for exchanging data between PLC and I/O modules",
          "To cool the PLC",
          "To provide power to the PLC"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 26,
        "q": "What happens to a Normally Closed (NC) contact in a Ladder Diagram when its operand is TRUE?",
        "o": [
          "It closes and allows flow",
          "It opens and blocks flow",
          "It remains unchanged",
          "It triggers an alarm"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 27,
        "q": "Which of the following is a benefit of using a PLC over traditional relay logic?",
        "o": [
          "Requires rewiring for every change",
          "Higher cost for complex systems",
          "Flexibility and ease of implementing changes",
          "Less reliable"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 28,
        "q": "In the context of sensor wiring, what does \"Same Source\" mean?",
        "o": [
          "The sensor and load share the same power supply",
          "The sensor and load have separate power supplies",
          "The sensor has no power supply",
          "The sensor only works with AC"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 29,
        "q": "What is the symbol for a Normally Closed (NC) contact in a Ladder Diagram?",
        "o": [
          "Two parallel vertical lines",
          "Two vertical lines with a diagonal slash",
          "A circle with a line through it",
          "A triangle"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 30,
        "q": "Which of the following is an example of an analog sensor?",
        "o": [
          "Push Button",
          "Limit Switch",
          "Temperature Sensor",
          "Proximity Sensor"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 31,
        "q": "What is the function of a \"Contactor\" in a motor control circuit?",
        "o": [
          "To measure motor speed",
          "To make or break the connection between the load and power supply",
          "To provide overload protection",
          "To convert AC to DC"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 32,
        "q": "Which programming language is based on flowcharts?",
        "o": [
          "Ladder Diagram (LD)",
          "Sequential Function Chart (SFC)",
          "Function Block Diagram (FBD)",
          "Structured Text (ST)"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 33,
        "q": "What is a \"Normally Open\" (NO) contact in a relay?",
        "o": [
          "A contact that is closed by default",
          "A contact that is open by default and closes when energized",
          "A contact that is always closed",
          "A contact that never closes"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 34,
        "q": "In a PLC, what is the \"Output Image Area\"?",
        "o": [
          "The memory area where the program is stored",
          "The memory area that holds the status of the outputs before they are sent to the output modules",
          "The physical output terminals",
          "The input status memory"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 35,
        "q": "What is the main advantage of using a PLC for complex control systems?",
        "o": [
          "It requires more space",
          "It is cheaper and more reliable than using numerous relays and timers",
          "It requires more wiring",
          "It cannot handle analog signals"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 36,
        "q": "Which of the following is a type of timer?",
        "o": [
          "On-Delay Timer",
          "Off-Delay Timer",
          "Air Timer",
          "All of the above"
        ],
        "sec": "عام",
      "a": 3
      },
      {
        "n": 37,
        "q": "What is the purpose of the \"Coil\" in a contactor?",
        "o": [
          "To physically hold the contacts together",
          "To generate an electromagnetic field that pulls the armature",
          "To provide overload protection",
          "To act as a spring"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 38,
        "q": "In a Ladder Diagram, what does the symbol --()-- represent?",
        "o": [
          "A Normally Open contact",
          "A Normally Closed contact",
          "An Output Coil",
          "A Timer"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 39,
        "q": "Which of the following sensors is used to detect the presence of an object without physical contact?",
        "o": [
          "Limit Switch",
          "Push Button",
          "Proximity Sensor",
          "Selector Switch"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 40,
        "q": "What is the function of an \"Overload Relay\" in a motor circuit?",
        "o": [
          "To start the motor",
          "To stop the motor instantly",
          "To protect the motor from overheating due to excessive current",
          "To change the direction of the motor"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 41,
        "q": "Which programming language uses blocks connected by lines to describe a function?",
        "o": [
          "Ladder Diagram (LD)",
          "Function Block Diagram (FBD)",
          "Sequential Function Chart (SFC)",
          "Instruction List (IL)"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 42,
        "q": "What is the purpose of the \"Program\" in a PLC?",
        "o": [
          "To provide power to the PLC",
          "To store the rules and logic that control the outputs based on inputs",
          "To physically connect the sensors",
          "To cool the CPU"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 43,
        "q": "In a PLC wiring diagram, what does \"L1\" and \"L2\" typically represent?",
        "o": [
          "The input and output terminals",
          "The power supply lines (Live and Neutral)",
          "The communication ports",
          "The grounding terminals"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 44,
        "q": "Which of the following is a type of digital input?",
        "o": [
          "Temperature sensor",
          "Pressure sensor",
          "Push button",
          "Flow meter"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 45,
        "q": "What is the \"Scan Cycle\" of a PLC?",
        "o": [
          "The time it takes to write a program",
          "The continuous process of reading inputs, executing the program, and updating outputs",
          "The time it takes to turn the PLC on and off",
          "The time it takes to download a program"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 46,
        "q": "Which of the following is a benefit of using Structured Text (ST)?",
        "o": [
          "It is graphical and easy to read",
          "It is high-level and can handle complex math operations",
          "It is based on relay logic",
          "It is the only language used in PLCs"
        ],
        "sec": "عام",
      "a": 1
      },
      {
        "n": 47,
        "q": "In a sensor, what does the \"Black\" wire typically represent in a 3-wire configuration?",
        "o": [
          "The positive power supply",
          "The negative power supply",
          "The output signal",
          "The ground"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 48,
        "q": "What is the function of a \"Relay\"?",
        "o": [
          "To control a high-power circuit with a low-power signal",
          "To measure temperature",
          "To provide overload protection",
          "To convert AC to DC"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 49,
        "q": "Which of the following is an example of an actuator (Output) in a PLC system?",
        "o": [
          "Proximity Sensor",
          "Push Button",
          "Motor Starter",
          "Limit Switch"
        ],
        "sec": "عام",
      "a": 2
      },
      {
        "n": 50,
        "q": "What does the term \"Scanning\" refer to in a PLC?",
        "o": [
          "The process of applying input data to the user program, executing it, and updating outputs",
          "The process of writing the program",
          "The process of physically wiring the PLC",
          "The process of turning on the PLC"
        ],
        "sec": "عام",
      "a": 0
      },
      {
        "n": 51,
        "q": "What is the primary purpose of a contactor in a classic control circuit?",
        "o": [
          "To measure the current flowing through the motor",
          "To make or break the connection between the load and the power supply",
          "To convert AC power to DC power",
          "To protect the motor from overheating"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 52,
        "q": "Which of the following is NOT a main part of a contactor?",
        "o": [
          "Coil",
          "Enclosure or Frame",
          "Bimetallic strip",
          "Contacts"
        ],
        "sec": "كلاسيك كنترول",
      "a": 2
      },
      {
        "n": 53,
        "q": "In a contactor, what is the function of the spring?",
        "o": [
          "To generate the electromagnetic field",
          "To return the movable contact to its original position when the coil is de-energized",
          "To conduct the main load current",
          "To insulate the contacts"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 54,
        "q": "Why is the electromagnetic core of an AC contactor made of laminated soft iron?",
        "o": [
          "To increase the weight of the contactor",
          "To reduce eddy currents",
          "To make it cheaper to manufacture",
          "To increase the magnetic field strength"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 55,
        "q": "What is the main function of an overload relay?",
        "o": [
          "To start the motor",
          "To reverse the direction of the motor",
          "To protect the motor from overheating and winding damage due to excessive current",
          "To control the speed of the motor"
        ],
        "sec": "كلاسيك كنترول",
      "a": 2
      },
      {
        "n": 56,
        "q": "A thermal overload relay works on the principle of:",
        "o": [
          "Electromagnetic induction",
          "A bimetallic strip bending due to heat",
          "Air pressure",
          "Photoelectric effect"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 57,
        "q": "In an overload relay, the tripping time is:",
        "o": [
          "Directly proportional to the current flow",
          "Inversely proportional to the current flow",
          "Independent of the current flow",
          "Always fixed at 10 seconds"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 58,
        "q": "Which of the following is a type of overload relay?",
        "o": [
          "Bimetallic thermal overload relay",
          "Electronic overload relay",
          "Both A and B",
          "Neither A nor B"
        ],
        "sec": "كلاسيك كنترول",
      "a": 2
      },
      {
        "n": 59,
        "q": "What is the main difference between a relay and a contactor?",
        "o": [
          "A relay has a coil, but a contactor does not",
          "A contactor has power contacts for high currents, while a relay is used for low-power signals",
          "A relay cannot be used in control circuits",
          "A contactor works only on DC"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 60,
        "q": "Which type of timer starts counting when the power is applied to its coil?",
        "o": [
          "Off-Delay Timer",
          "On-Delay Timer",
          "Air Timer",
          "Mechanical Timer"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 61,
        "q": "Which type of timer starts counting when the power is removed from its coil?",
        "o": [
          "On-Delay Timer",
          "Off-Delay Timer",
          "Electronic Timer",
          "Gear Timer"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 62,
        "q": "What is the purpose of the \"Latch\" in a classic control circuit?",
        "o": [
          "To permanently stop the motor",
          "To keep the circuit energized after the start button is released",
          "To reset the overload relay",
          "To change the motor speed"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 63,
        "q": "In a \"Start-Stop\" push button circuit, what type of contact is used for the Stop button?",
        "o": [
          "Normally Open (NO)",
          "Normally Closed (NC)",
          "Normally Open and Normally Closed",
          "A selector switch"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 64,
        "q": "What happens when the bimetallic strip in a thermal overload relay heats up beyond the set value?",
        "o": [
          "It expands and closes the circuit",
          "It bends and activates the trip contact, breaking the circuit to the contactor coil",
          "It melts and shorts the circuit",
          "It has no effect on the circuit"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 65,
        "q": "Which of the following is a type of switch used in classic control?",
        "o": [
          "Limit Switch",
          "Selector Switch",
          "Push Button",
          "All of the above"
        ],
        "sec": "كلاسيك كنترول",
      "a": 3
      },
      {
        "n": 66,
        "q": "What is the function of a \"Limit Switch\"?",
        "o": [
          "To detect the presence of an object without contact",
          "To detect the position of a moving part by physical contact",
          "To measure temperature",
          "To control the speed of a motor"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 67,
        "q": "What is the main advantage of using a contactor over a manual switch for motor control?",
        "o": [
          "It is cheaper",
          "It allows remote and automatic control of high-power circuits",
          "It requires no maintenance",
          "It works only on DC"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 68,
        "q": "In a contactor, what happens when the coil is energized?",
        "o": [
          "The spring pushes the movable contact away",
          "The electromagnetic field pulls the armature, closing the contacts",
          "The contacts open",
          "The coil burns out"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 69,
        "q": "What is the purpose of the \"Enclosure\" in a contactor?",
        "o": [
          "To generate the magnetic field",
          "To protect the internal parts and insulate the contacts",
          "To conduct the load current",
          "To increase the speed of operation"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 70,
        "q": "Which of the following is an example of a \"Power Circuit\" component?",
        "o": [
          "Push Button",
          "Contactor's main contacts",
          "Overload relay's auxiliary contact",
          "Selector Switch"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 71,
        "q": "What is the function of a \"Selector Switch\" in classic control?",
        "o": [
          "To start and stop the motor only",
          "To select between different modes of operation (e.g., Auto/Manual)",
          "To protect the motor from overload",
          "To measure the current"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 72,
        "q": "In a classic control circuit, what does the abbreviation \"OL\" stand for?",
        "o": [
          "Open Loop",
          "Overload",
          "Output Logic",
          "Operating Level"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 73,
        "q": "What is the purpose of the \"Test Button\" on a thermal overload relay?",
        "o": [
          "To test the motor speed",
          "To manually simulate a trip condition to check the circuit",
          "To reset the relay after a trip",
          "To adjust the current setting"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 74,
        "q": "Which of the following is NOT a part of a relay?",
        "o": [
          "Electromagnet",
          "Movable Armature",
          "Bimetallic strip",
          "Spring"
        ],
        "sec": "كلاسيك كنترول",
      "a": 2
      },
      {
        "n": 75,
        "q": "What is the main difference between a \"Control Circuit\" and a \"Power Circuit\" in a motor control system?",
        "o": [
          "The control circuit carries high current, while the power circuit carries low current",
          "The control circuit carries low current for logic, while the power circuit carries high current for the motor",
          "There is no difference",
          "The control circuit works on AC, while the power circuit works on DC"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 76,
        "q": "In a contactor, what is the \"Armature\"?",
        "o": [
          "The fixed part of the electromagnet",
          "The movable part of the electromagnet connected to the moving contact",
          "The coil winding",
          "The spring"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 77,
        "q": "Which of the following is a function of a classic control system?",
        "o": [
          "To design control circuits for motors and production lines using hard-wired components",
          "To program a PLC using Ladder logic",
          "To convert analog signals to digital",
          "To communicate over a network"
        ],
        "sec": "كلاسيك كنترول",
      "a": 0
      },
      {
        "n": 78,
        "q": "What happens to the contacts of a contactor when the coil is de-energized?",
        "o": [
          "They remain closed",
          "They open due to the spring force",
          "They burn out",
          "They vibrate"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      },
      {
        "n": 79,
        "q": "In a 3-phase motor power circuit, how many main contacts does a contactor typically have?",
        "o": [
          "1",
          "2",
          "3",
          "4"
        ],
        "sec": "كلاسيك كنترول",
      "a": 2
      },
      {
        "n": 80,
        "q": "What is the purpose of the \"Reset Button\" on an overload relay?",
        "o": [
          "To test the relay",
          "To return the relay to its normal operating state after a trip",
          "To adjust the current setting",
          "To start the motor"
        ],
        "sec": "كلاسيك كنترول",
      "a": 1
      }
    ]
  }
,
{
  "id": "materials-sheet1",
  "courseId": "material-selection",
  "name": "اختيار المواد — شيت عمليات التصنيع",
  "yearId": "year2",
  "deptId": "mechatronics",
  "count": 15,
  "source": "شيت (1) اختيار المواد.pdf",
  "sourceUrl": "https://drive.google.com/file/d/1pcJIL82TF-uU6XmJDwHUFwdxd47MgDtJ/view",
  "note": "١٥ سؤال من شيت عمليات التصنيع في ملف المادة. الملف مفيهوش إجابات، فالصفحة بتعرض السؤال والاختيارات للتدريب. سؤال رقم ١٦ في الملف (مطابقة عمليات الصب بالحالات) سيبته بره لأنه محتاج إجابة مرجعية.",
  "questions": [
    {
      "n": 1,
      "q": "Technologies that used to transform matter into engineered materials",
      "o": [
        "Machining",
        "forming",
        "Nanotechnology",
        "All of the mentioned"
      ],
      "sec": "عمليات التصنيع",
      "a": 3
    },
    {
      "n": 2,
      "q": "Which of the following is considered a factor affecting the selection of the manufacturing process?",
      "o": [
        "Material type.",
        "Product shape.",
        "Product details.",
        "All of the mentioned"
      ],
      "sec": "عمليات التصنيع",
      "a": 3
    },
    {
      "n": 3,
      "q": "Sand casting can be used for very large castings",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 4,
      "q": "Investment casting can be used for very complex castings.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 5,
      "q": "Sand casting can be used for thin walls products.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 1
    },
    {
      "n": 6,
      "q": "Pressure die casting gives good reproduction of detail",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 7,
      "q": "Pressure die casting or investment casting gives the best finish",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 8,
      "q": "Sand casting can be used for high melting point alloys.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 9,
      "q": "Manipulative methods include",
      "o": [
        "Turning",
        "Drilling",
        "forging",
        "milling"
      ],
      "sec": "عمليات التصنيع",
      "a": 2
    },
    {
      "n": 10,
      "q": "The choice of process depends on the geometric form required for the product.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 11,
      "q": "The cost of all processes increases as the required tolerance is increased.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 12,
      "q": "Riveted are generally meant to be temporary joints.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 13,
      "q": "Factors that determine the joining process are",
      "o": [
        "Material",
        "Cost",
        "component shape",
        "All of the mentioned"
      ],
      "sec": "عمليات التصنيع",
      "a": 3
    },
    {
      "n": 14,
      "q": "Planning and shaping produce the least smooth surfaces.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 0
    },
    {
      "n": 15,
      "q": "The required surface finish and dimensional accuracy have no effect on the choice of process or processes.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع",
      "a": 1
    }
  ]
}
,
{
  "id": "materials-quiz",
  "courseId": "material-selection",
  "name": "اختيار المواد — كويز بالإجابات",
  "yearId": "year2",
  "deptId": "mechatronics",
  "count": 10,
  "source": "كويز (بالحل) اختيار المواد.pdf",
  "sourceUrl": "https://drive.google.com/file/d/1svk4u6mw1GHr_7JLJo_HU-BDzgxenLgu/view",
  "note": "١٠ أسئلة من كويز المادة، والإجابة الصح معلّمة في الملف الأصلي فالصفحة بتصحح اختيارك فورًا. الملف صور مش نص، فاتقرأ صفحة صفحة. في سؤال ٤ الاختيارات كانت مقسومة غلط في الملف (Ceramics D Composite)، فصلتها زي ما هي واضحة في الملف.",
  "questions": [
    {
      "n": 1,
      "q": "Steel-reinforced concrete, Vinyl-coated are example of composite materials",
      "o": [
        "True",
        "False"
      ],
      "a": 0,
      "sec": "كويز المادة"
    },
    {
      "n": 2,
      "q": "Materials which contain iron as a base are called",
      "o": [
        "Ferrous metal.",
        "Ceramics",
        "Composite",
        "NON ferrous metal."
      ],
      "a": 0,
      "sec": "كويز المادة"
    },
    {
      "n": 3,
      "q": "Engineering materials are defined as \"Solid substances from which useful things or objects are made by manufacturing process\"",
      "o": [
        "True",
        "False"
      ],
      "a": 0,
      "sec": "كويز المادة"
    },
    {
      "n": 4,
      "q": "High electrical and thermal conductivity are general properties of",
      "o": [
        "Ferrous metal.",
        "Ceramics",
        "Composite",
        "NON ferrous metal."
      ],
      "a": 0,
      "sec": "كويز المادة"
    },
    {
      "n": 5,
      "q": "Low electrical conductivity and high temperature resistance are properties of plastics",
      "o": [
        "True",
        "False"
      ],
      "a": 1,
      "sec": "كويز المادة"
    },
    {
      "n": 6,
      "q": "Plastics are those which are inorganic, non-metallic materials.",
      "o": [
        "True",
        "False"
      ],
      "a": 1,
      "sec": "كويز المادة"
    },
    {
      "n": 7,
      "q": "Structures, Airplanes and Trains are applications of Composite materials",
      "o": [
        "True",
        "False"
      ],
      "a": 1,
      "sec": "كويز المادة"
    },
    {
      "n": 8,
      "q": "Different materials possess different properties to meet the various requirements for engineering purposes.",
      "o": [
        "True",
        "False"
      ],
      "a": 0,
      "sec": "كويز المادة"
    },
    {
      "n": 9,
      "q": "Copper is ferrous metal",
      "o": [
        "True",
        "False"
      ],
      "a": 1,
      "sec": "كويز المادة"
    },
    {
      "n": 10,
      "q": "Composite materials are the Combination of two or more organic or in-organic Components",
      "o": [
        "True",
        "False"
      ],
      "a": 0,
      "sec": "كويز المادة"
    }
  ]
}
,
{
  "id": "hydraulics-sheets",
  "courseId": "pneumatics-hydraulics",
  "name": "هيدروليك ونيوماتيك — أسئلة الشيتات",
  "yearId": "year2",
  "deptId": "mechatronics",
  "count": 43,
  "source": "شيت (1) و(2) و(3) هيدروليك.pdf",
  "sourceUrl": "https://drive.google.com/drive/folders/1n5PXTzqI-ResrQCOFi-UCR-4tsf5vUzg",
  "note": "٤٣ سؤال من شيتات الهيدروليك الثلاثة، زي ما هي في الملفات. الملفات مفيهاش إجابات، فالصفحة بتعرض الأسئلة للتدريب فقط.",
  "questions": [
    {
      "n": 1,
      "q": "Define internal, external, and open-channel flows.",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Internal flow: السائل محبوس جوه ماسورة أو قناة مقفولة.", "External flow: السائل بيتحرك حوالين جسم غاطس فيه.", "Open-channel flow: سطح السائل مكشوف للهوا (زي القناة أو النهر)، والضغط على السطح = الضغط الجوي."]
    },
    {
      "n": 2,
      "q": "What is a fluid? How does it differ from a solid? How does a gas differ from a liquid?",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Fluid: مادة بتتشكّل على شكل الوعا اللي فيها وبتتحرك لو أثرت عليها قوة قص (shear).", "الفرق عن الصلب: الصلب بيقاوم قوة القص بانحراف ثابت، السائل بيستمر في التشكّل.", "الفرق بين الغاز والسائل: الغاز بيتمدد ليملأ أي حجم، والسائل بياخد حجم محدود وبيسيب سطح حر."]
    },
    {
      "n": 3,
      "q": "Define incompressible flow and incompressible fluid. Must the flow of a compressible fluid necessarily be treated as compressible?",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Incompressible flow: الكثافة ثابتة عمليًا مع الحركة (dv = 0).", "Incompressible fluid: مائع الكثافة بتاعته ما بتتغيرش بالضغط.", "لأ — مش لازم: لو سرعة الغاز أقل من 0.3 من سرعة الصوت (Mach < 0.3) بيتعامل كأنه غير قابل للانضغاط."]
    },
    {
      "n": 4,
      "q": "What is forced flow? How does it differ from natural flow? Is flow caused by winds forced or natural flow?",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Forced flow: السائل بيتحرك بفعل مؤثر خارجي (مضخة/مروحة/فرق ضغط).", "Natural flow: بيتحرك بفعل الطفو الناتج عن فرق الكثافة.", "الهوا اللي بتحركة الرياح natural، لأن الحركة ناتجة عن اختلاف الضغط والكثافة في الجو."]
    },
    {
      "n": 5,
      "q": "Consider the flow of air over the wings of an aircraft. Is this flow internal or external? How about the flow of gases through a jet engine?",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["الهوا حوالين جناح الطيارة: external flow، لأن الجناح جسم غاطس في الهوا.", "الغازات جوه محرك نفاث: internal flow، لأنها بتتحرك جوه مجرى مقفول."]
    },
    {
      "n": 6,
      "q": "What is a steady-flow process?",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Steady-flow: خصائص السائل في أي نقطة ما بتتغيرش بمرور الوقت (∂/∂t = 0)، مع إن السائل نفسه بيعدي."]
    },
    {
      "n": 7,
      "q": "Define stress, normal stress, shear stress, and pressure.",
      "o": [],
      "sec": "مقدمة ومفاهيم أساسية",
      "model": ["Stress: قوة على وحدة المساحة.", "Normal stress: القوة عمودية على السطح (شد أو ضغط).", "Shear stress: القوة موازية للسطح.", "Pressure: الضغط العادي في السائل، وبيتأثر بالاتجاه وبيزيد مع العمق."]
    },
    {
      "n": 8,
      "q": "What is the weight, in N, of an object with a mass of 200 kg at a location where g = 9.6 m/s2?",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 1920, "unit": "N", "tol": 0.01 }
    },
    {
      "n": 9,
      "q": "A 3 kg plastic tank that has a volume of 0.2 m3 is filled with liquid water. Assuming the density of water is 1000 kg/m3; determine the weight of the combined system.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 1991, "unit": "N", "tol": 0.01 }
    },
    {
      "n": 10,
      "q": "The deep body temperature of a healthy person is 37 °C. What is it in kelvins?",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 310.15, "unit": "K", "tol": 0.001 }
    },
    {
      "n": 11,
      "q": "The temperature of a system rises by 70 °C during a heating process. Express this rise in temperature in kelvins.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 70, "unit": "K", "tol": 0.001 }
    },
    {
      "n": 12,
      "q": "The flash point of engine oil is 363 °F. What is the absolute flash-point temperature in K and R?",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["°F = 363 → K = (363 − 32) × 5/9 + 273.15 = 457 K.", "R = 363 + 459.67 = 822.7 R."]
    },
    {
      "n": 13,
      "q": "The temperature of ambient air in a certain location is measured to be -40°C. Express this temperature in Fahrenheit (°F), Kelvin (K), and Rankine (R) units.",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["−40 °C = −40 °F (نقطة التقاء المقياسين).", "K = −40 + 273.15 = 233.15 K.", "R = −40 + 459.67 = 419.67 R."]
    },
    {
      "n": 14,
      "q": "A vacuum gage connected to a chamber reads 35 kPa at a location where the atmospheric pressure is 92 kPa. Determine the absolute pressure in the chamber.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 57, "unit": "kPa", "tol": 0.01 }
    },
    {
      "n": 15,
      "q": "The pressure in a water line is 1500 kPa. What is the line pressure in (a) lb/ft2 units and (b) lbf/in2 (psi) units?",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["1500 kPa × 20.8854 = 31,328 lb/ft².", "1500 kPa × 0.145038 = 217.6 psi."]
    },
    {
      "n": 16,
      "q": "If the pressure inside a rubber balloon is 1500 mmHg, what is this pressure in pounds- force per square inch (psi)?",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 29.0, "unit": "psi", "tol": 0.02 }
    },
    {
      "n": 17,
      "q": "A gas is contained in a vertical, frictionless piston–cylinder device. The piston has a mass of 3.2 kg and a cross-sectional area of 35 cm2. A compressed spring above the piston exerts a force of 150 N on the piston. If the atmospheric pressure is 95 kPa, determine the pressure inside the cylinder.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 146.8, "unit": "kPa", "tol": 0.01 }
    },
    {
      "n": 18,
      "q": "Both a gage and a manometer are attached to a gas tank to measure its pressure. If the reading on the pressure gage is 80 kPa, determine the distance between the two fluid levels of the manometer if the fluid is (a) mercury (ρ = 13600 kg/m3) or (b) water (ρ = 1000 kg/m3). (1-64)",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["(a) الزئبق: h = 80,000 / (13,600 × 9.81) = 0.60 m.", "(b) المية: h = 80,000 / (1000 × 9.81) = 8.16 m."]
    },
    {
      "n": 19,
      "q": "A pressure gauge installed in a high pressure boiler reads 18.5 kgf/cm2 gauge and the barometer reads 756 mm.Hg what will be the absolute pressure in the boiler in kgf/cm2 and kPa?",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["756 mmHg = 100.8 kPa = 1.028 kgf/cm².", "الضغط المطلق = 18.5 + 1.028 = 19.53 kgf/cm².", "بالكيلوباسكال: 19.53 × 98.0665 = 1915 kPa."]
    },
    {
      "n": 20,
      "q": "The height of a mercury manometer column which is used to measure a vacuum 700 mm, and the barometer reads 97 kPa. Determine the pressure.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 3.7, "unit": "kPa", "tol": 0.05 }
    },
    {
      "n": 21,
      "q": "A vertical cylinder containing Argon gas is fitted with a piston of 40 kg mass and cross- sectional area of 0.25 m2. The atmospheric pressure outside the cylinder is 95 kPa and the local gravitational acceleration is 9.79 m/s2. What is the Argon pressure inside the cylinder?",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 96.6, "unit": "kPa", "tol": 0.01 }
    },
    {
      "n": 22,
      "q": "A hydraulic lift is to be used to lift a 2500 kg weight by putting a weight of 25 kg on a piston with a diameter of 10 cm. Determine the diameter of the piston on which the weight is to be placed.",
      "o": [],
      "sec": "خواص الموائع",
      "num": { "value": 1.0, "unit": "m", "tol": 0.01 }
    },
    {
      "n": 23,
      "q": "A 4-kW resistance heater in a water heater runs for 3 hours to raise the water temperature to the desired level. Determine the amount of electric energy used in both kWh and kJ.",
      "o": [],
      "sec": "خواص الموائع",
      "model": ["الطاقة = 4 kW × 3 h = 12 kWh.", "بالكيلوجول: 12 × 3600 = 43,200 kJ."]
    },
    {
      "n": 24,
      "q": "Define mass and volume flow rates. How are they related to each other?",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["Mass flow rate: كتلة السائل اللي بتعدي في الثانية (kg/s).", "Volume flow rate: حجم السائل اللي بيعدي في الثانية (m³/s).", "العلاقة: mdot = ρ × Q."]
    },
    {
      "n": 25,
      "q": "Consider a device with one inlet and one outlet. If the volume flow rates at the inlet and at the outlet are the same, is the flow through this device necessarily steady? Why?",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["لأ، مش بالضرورة. تساوي التصرف عند المدخل والمخرج معناه إن الكتلة محفوظة، لكن ممكن السرعة أو الكثافة تتغير مع الوقت في نقطة معينة — والاستقرار معناه إن الخصائص ما بتتغيرش بالوقت."]
    },
    {
      "n": 26,
      "q": "Air enters a nozzle steadily at 2.21 kg/m³ and 30 m/s and leaves at 0.762 kg/m³ and 180 m/s. If the inlet area of the nozzle is 80 cm², determine (a) the mass flow rate through the nozzle, and (b) the exit area of the nozzle.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["mdot = ρ₁ A₁ V₁ = 2.21 × 0.008 × 30 = 0.53 kg/s.", "A₂ = mdot / (ρ₂ V₂) = 0.53 / (0.762 × 180) = 0.00387 m² = 38.7 cm²."]
    },
    {
      "n": 27,
      "q": "A double-acting hydraulic cylinder has a bore of 80 mm and a piston rod of 45 mm diameter. It is supplied with 25 L/min of oil. Determine (a) the extension speed, (b) the retraction speed, and (c) the flow rate of the oil leaving the cylinder during extension. Give the speeds in m/min.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["مساحة المكبس = π×0.08²/4 = 50.27 cm² → سرعة الفرد = 25 / 50.27 = 4.97 m/min.", "مساحة حلقة الساق = π(0.08² − 0.045²)/4 = 34.4 cm² → سرعة الرجوع = 25 / 34.4 = 7.28 m/min.", "التصرف الخارج من ناحية الساق أثناء الفرد = 4.97 × 34.4 = 17.1 L/min."]
    },
    {
      "n": 28,
      "q": "Water flows at 40 L/min through a hose of 25 mm inside diameter that ends in a nozzle of 10 mm exit diameter. Determine (a) the mass flow rate, (b) the water velocity in the hose, and (c) the water velocity at the nozzle exit.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["mdot = 40 L/min = 0.667 kg/s.", "سرعة الخرطوم: 6.667×10⁻⁴ / (π×0.025²/4) = 1.36 m/s.", "سرعة فوهة 10 mm: 6.667×10⁻⁴ / (π×0.01²/4) = 8.49 m/s."]
    },
    {
      "n": 29,
      "q": "What is mechanical energy? How does it differ from thermal energy? What are the forms of mechanical energy of a fluid stream?",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["Mechanical energy: طاقة الحركة والوضع والضغط اللي بيحملها السائل.", "بتختلف عن الحرارة إنها طاقة منظمة قابلة للتحويل لشغل بالكامل (مبدئيًا).", "أشكالها في السائل: حركة (V²/2)، وضع (gz)، ضغط (P/ρ)."]
    },
    {
      "n": 30,
      "q": "Consider a river flowing toward a lake at an average velocity of 3 m/s at a rate of 500 m³/s at a location 90 m above the lake surface. Determine the total mechanical energy of the river water per unit mass and the power generation potential of the entire river at that location.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["الطاقة الميكانيكية لكل كجم = gz + V²/2 = 9.81×90 + 3²/2 = 887 J/kg.", "القدرة الممكنة = mdot × e = (500 × 1000) × 887 = 444 MW."]
    },
    {
      "n": 31,
      "q": "Electric power is to be generated by installing a hydraulic turbine–generator at a site 70 m below the free surface of a large water reservoir that can supply water at a rate of 1500 kg/s steadily. If the mechanical power output of the turbine is 800 kW and the electric power generation is 750 kW, determine the turbine efficiency and the combined turbine–generator efficiency of this plant. Neglect losses in the pipes.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["القدرة المتاحة = 1500 × 9.81 × 70 = 1030 kW.", "كفاءة التربينة = 800 / 1030 = 77.7%.", "كفاءة التربينة والمولد مع بعض = 750 / 1030 = 72.8%."]
    },
    {
      "n": 32,
      "q": "At a certain location, wind is blowing steadily at 12 m/s. Determine the mechanical energy of air per unit mass and the power generation potential of a wind turbine with 50 m-diameter blades at that location. Also determine the actual electric power generation assuming an overall efficiency of 30 percent. Take the air density to be 1.25 kg/m³.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["الطاقة لكل كجم = V²/2 = 12²/2 = 72 J/kg.", "مساحة الريشة = π×25² = 1963 m² → mdot = 1.25×1963×12 = 29,450 kg/s.", "القدرة = 29,450 × 72 = 2.12 MW، والفعلي عند 30% = 636 kW."]
    },
    {
      "n": 33,
      "q": "Water is pumped from a lake to a storage tank 20 m above at a rate of 70 L/s while consuming 20.4 kW of electric power. Disregarding any frictional losses in the pipes and any changes in kinetic energy, determine (a) the overall efficiency of the pump–motor unit and (b) the pressure difference between the inlet and the exit of the pump. Pneumatics",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["القدرة المفيدة = ρ Q g H = 1000 × 0.07 × 9.81 × 20 = 13.7 kW.", "الكفاءة = 13.7 / 20.4 = 67.3%.", "فرق الضغط = ρ g H = 196 kPa."]
    },
    {
      "n": 34,
      "q": "A hydraulic pump delivers 50 L/min at a pressure of 140 bar. Its overall efficiency is 0.82. Determine (a) the hydraulic power delivered by the pump, (b) the shaft power required to drive the pump, and (c) the power lost as heat in the pump.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["(a) القدرة الهيدروليكية = p Q = 140×10⁵ × 8.333×10⁻⁴ = 11.67 kW.", "(b) قدرة العمود = 11.67 / 0.82 = 14.23 kW.", "(c) المفقود كحرارة = 14.23 − 11.67 = 2.56 kW."]
    },
    {
      "n": 35,
      "q": "A pressurized tank of water has a 10 cm-diameter orifice at the bottom, where water discharges to the atmosphere. The water level is 3 m above the outlet. The tank air pressure above the water level is 300 kPa (absolute) while the atmospheric pressure is 100 kPa. Neglecting frictional effects, determine the initial discharge rate of water from the tank.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "num": { "value": 168, "unit": "L/s", "tol": 0.03 }
    },
    {
      "n": 36,
      "q": "The water level in a tank is 20 m above the ground. A hose is connected to the bottom of the tank, and the nozzle at the end of the hose is pointed straight up. The tank cover is airtight, and the air pressure above the water surface is 2 atm gage. The system is at sea level. Determine the maximum height to which the water stream could rise.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "num": { "value": 40.7, "unit": "m", "tol": 0.02 }
    },
    {
      "n": 37,
      "q": "The water level in a tank is 20 m above the ground. A hose is connected to the bottom of the tank, and the nozzle at the end of the hose is pointed straight up. The water stream from the nozzle is observed to rise 25 m above the ground. Explain what may cause the water from the hose to rise above the tank level.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["ممكن لو الضغط جوه التانك أعلى من الضغط الجوي (تانك مقفول ومضغوط)، فالمية بتطلع بضغط أعلى من ضغط عمود المية نفسه.", "أو لو فيه مضخة على الخط بتزود الضغط."]
    },
    {
      "n": 38,
      "q": "A hydraulic turbine has 85 m of head available at a flow rate of 0.25 m³/s, and its overall turbine– generator efficiency is 78 percent. Determine the electric power output of this turbine.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "num": { "value": 163, "unit": "kW", "tol": 0.03 }
    },
    {
      "n": 39,
      "q": "A pump delivers 60 L/min of oil to a hydraulic system. Determine the inside diameter required for (a) the pressure line, if the oil velocity must not exceed 4 m/s, and (b) the return line, if the velocity must not exceed 2 m/s. (c) What is the oil velocity in the pressure line if a tube of 16 mm inside diameter is used instead?",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["(a) خط الضغط: A = Q/V = 1×10⁻³/4 = 2.5×10⁻⁴ m² → d = 17.8 mm.", "(b) خط الرجوع: A = 1×10⁻³/2 = 5×10⁻⁴ m² → d = 25.2 mm.", "(c) بقطر 16 mm: A = 2.01×10⁻⁴ m² → V = 4.97 m/s."]
    },
    {
      "n": 40,
      "q": "Hydraulic oil of kinematic viscosity 46 cSt flows at 40 L/min through a tube of 16 mm inside diameter. (a) Determine the average velocity and the Reynolds number. (b) Is the flow laminar or turbulent? (c) What is the largest flow rate, in L/min, that keeps the flow laminar?",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["(a) V = Q/A = 6.667×10⁻⁴ / 2.01×10⁻⁴ = 3.32 m/s، و Re = V d / ν = 3.32×0.016/46×10⁻⁶ = 1153.", "(b) Re < 2000 → laminar.", "(c) أعلى تصرف لaminar: V = 2000×46×10⁻⁶/0.016 = 5.75 m/s → Q = 69 L/min."]
    },
    {
      "n": 41,
      "q": "A hydraulic line loses pressure between the pump and the actuator. (a) Name three places where pressure is lost. (b) What happens to the lost energy, and what are the two main consequences? (c) State two ways of reducing the loss in a line.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["(a) ثلاثة أماكن: الخراطيم نفسها (احتكاك)، الوصلات والكوعات، والصمامات (الاتجاهية وضبط التصرف).", "(b) الطاقة المفقودة بتتحول حرارة، والنتيجة: سخونة الزيت ونقص القدرة المتاحة للمشغّل.", "(c) تقليل الفقد: تكبير قطر الخط وتقصير المسافة، وتقليل عدد الكوعات والوصلات."]
    },
    {
      "n": 42,
      "q": "A directional control valve has a pressure drop of 5 bar at a flow rate of 30 L/min. (a) Estimate the pressure drop at 45 L/min. (b) Determine the power lost as heat in the valve at 45 L/min.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "model": ["(a) الفقد بيتغير مع مربع التصرف: ΔP = 5 × (45/30)² = 11.25 bar.", "(b) القدرة المفقودة = ΔP × Q = 11.25×10⁵ × 7.5×10⁻⁴ = 844 W."]
    },
    {
      "n": 43,
      "q": "Oil of density 870 kg/m³ flows through a valve port that behaves as an orifice of 4 mm diameter with a discharge coefficient of 0.62. The pressure drop across the port is 30 bar. Determine the flow rate in L/min.",
      "o": [],
      "sec": "معادلات سريان الموائع",
      "num": { "value": 38.8, "unit": "L/min", "tol": 0.05 }
    }
  ]
}
,
{
  "id": "matlab-sheets",
  "courseId": "matlab-mechatronics",
  "name": "برمجة ماتلاب — أسئلة الشيتات",
  "yearId": "year2",
  "deptId": "mechatronics",
  "count": 24,
  "source": "شيت (2) و(3) و(4) ماتلاب.pdf",
  "sourceUrl": "https://drive.google.com/drive/folders/109bUa07gg7Wy421QW2Y4R6EwxDFewAwb",
  "note": "٢٤ مسألة من شيتات ماتلاب (٢ و٣ و٤). شيت (1) سيبته بره لأن مسائله معادلات رياضية والاستخراج النصي بيطلّعها مشوهة، ومش هينفع أعيد كتابتها من غير ما أخمّن. الملفات مفيهاش إجابات.",
  "questions": [
    {
      "n": 1,
      "q": "If the voltage across a charging capacitor is expressed as v(t) = 10(1 - e^(-0.2t)), use MATLAB to plot the voltage for t = 1:50 seconds with an increment of 1 second.",
      "o": [],
      "sec": "شيت (2) ماتلاب",
      "model": ["t = 1:50;", "v = 10*(1 - exp(-0.2*t));", "plot(t,v), grid on, xlabel('t (s)'), ylabel('v (V)')"],
      "src": "شيت (2) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1FDFAlaMWQGQURvwy2d8AvZxPCGL44hGN/view"
    },
    {
      "n": 2,
      "q": "Plot the voltage across an electric circuit expressed as v(t) = 5e^(-2t) sin(100t). Use MATLAB to obtain a plot of v(t) for a period of 2 seconds.",
      "o": [],
      "sec": "شيت (2) ماتلاب",
      "model": ["t = 0:0.001:2;", "v = 5*exp(-2*t).*sin(100*t);", "plot(t,v), grid on, xlabel('t (s)'), ylabel('v (V)')"],
      "src": "شيت (2) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1FDFAlaMWQGQURvwy2d8AvZxPCGL44hGN/view"
    },
    {
      "n": 3,
      "q": "If y = 10(1 - e^(-0.055x)), use MATLAB to plot y versus x for the period 0 to 100.",
      "o": [],
      "sec": "شيت (2) ماتلاب",
      "model": ["x = 0:1:100;", "y = 10*(1 - exp(-0.055*x));", "plot(x,y), grid on, xlabel('x'), ylabel('y')"],
      "src": "شيت (2) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1FDFAlaMWQGQURvwy2d8AvZxPCGL44hGN/view"
    },
    {
      "n": 4,
      "q": "Use the MATLAB built-in rand function to define a row vector A of size 1x15, then show how to obtain: the greater element, the smaller element, the elements rearranged in ascending order, the summation of the elements, and the product of the elements.",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["A = rand(1,15);", "mx = max(A); mn = min(A);", "asc = sort(A);", "s = sum(A); p = prod(A);"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 5,
      "q": "Repeat the previous operations with the MATLAB built-in rand function on a row vector A of size 1x50.",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["A = rand(1,50);", "mx = max(A); mn = min(A);", "asc = sort(A);", "s = sum(A); p = prod(A);"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 6,
      "q": "Use MATLAB to find the solution of the two linear systems of five equations: (1) 2x1+3x2+4x3-5x4+7x5 = -35, 8x1-2x2-3x3+9x4+3x5 = 53, 4x2+6x3-3x4-2x5 = -33, 5x1-7x2+8x3+3x4-9x5 = -19, 3x1+5x2-2x3+4x4+6x5 = 27. (2) 97x1+17x2+95x3+41x4+7x5 = 37, 40x1+4x2+45x3+29x4+72x5 = 30, 13x1+47x2+53x3+28x4+76x5 = 37, 72x1+9x2+6x3+75x4+65x5 = 70, 89x1+65x2+49x3+9x4+81x5 = 16.",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["A1 = [2 3 4 -5 7; 8 -2 -3 9 3; 0 4 6 -3 -2; 5 -7 8 3 -9; 3 5 -2 4 6];", "b1 = [-35; 53; -33; -19; 27];", "x1 = A1\\b1        % = [2; 1; -5; 3; -1]", "A2 = [97 17 95 41 7; 40 4 45 29 72; 13 47 53 28 76; 72 9 6 75 65; 89 65 49 9 81];", "b2 = [37; 30; 37; 70; 16];", "x2 = A2\\b2        % = [-0.0732; 0.1281; 0.0313; 0.9410; 0.0516]"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 7,
      "q": "Use MATLAB to calculate: (a) the sum of the series 1, 3, 5, ..., 99; (b) the sum of the series 100, 93, 86, ..., 9, 2; (c) x = 17!/(13! x 14!) + 31!/(19! x 11!).",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["(a) sum(1:2:99)            % = 2500", "(b) sum(100:-7:2)          % = 765", "(c) x = factorial(17)/(factorial(13)*factorial(14)) + factorial(31)/(factorial(19)*factorial(11));  % ≈ 1.6936e9"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 8,
      "q": "Six resistances are connected in parallel: R1 = 100, R2 = 50, R3 = 150, R4 = 200, R5 = 300, R6 = 250 ohm. Use MATLAB to obtain the equivalent resistance, given 1/Req = 1/R1 + 1/R2 + ...",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["R = [100 50 150 200 300 250];", "Req = 1/sum(1./R)          % = 20.41 ohm"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 9,
      "q": "Using MATLAB, obtain a 3-D plot between x, y and z where x = [2 4 6 8 10], y = [1 2 3 4 5] and z is the 5x5 matrix given in the sheet.",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["x = [2 4 6 8 10]; y = [1 2 3 4 5];", "z = [2220.6 0 0 0 0; 1160.4 1106.3 0 0 0; 806.9 0 734.86 0 0; 630.2 576.1 0 549.1438 0; 524.2 0 0 0 436.4909];", "mesh(x,y,z)  % أو surf(x,y,z)"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 10,
      "q": "Using MATLAB, obtain a 3-D plot between x, y and z where x = [1 2 3 4], y = [1 2 3 4] and z is the 4x4 matrix given in the sheet.",
      "o": [],
      "sec": "شيت (3) ماتلاب",
      "model": ["x = [1 2 3 4]; y = [1 2 3 4];", "z = [2 -1 4 5; 3 8 7 4; 7 9 -1 -4; 5 7 6 1];", "mesh(x,y,z)  % أو surf(x,y,z)"],
      "src": "شيت (3) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1WdYtY5FkWJ6NuGt3SC4WqDnt2nTaPdPZ/view"
    },
    {
      "n": 11,
      "q": "Use the MATLAB for-end statement to calculate the area under the curve y = x^2 for x = 0 to x = 5.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["area = 0;", "for x = 0:0.01:5", "    area = area + x^2*0.01;", "end", "% area ≈ 41.67"],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 12,
      "q": "Use the MATLAB for-end statement to calculate the area under the curve y = x^2 + 1 for x = 2 to x = 7.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["area = 0;", "for x = 2:0.01:7", "    area = area + (x^2+1)*0.01;", "end", "% area ≈ 116.67"],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 13,
      "q": "Use the MATLAB for-end statement to calculate the summation of the series 1, 3, 5, ..., 99.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["s = 0;", "for k = 1:2:99", "    s = s + k;", "end", "% s = 2500"],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 14,
      "q": "Use the MATLAB for-end statement to calculate the product of the series 1, 3, 5, ..., 99.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["p = 1;", "for k = 1:2:99", "    p = p*k;", "end", "% p = حاصل ضرب الأعداد الفردية من 1 لـ99"],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 15,
      "q": "Use MATLAB SIMULINK to create a model that compares two constants. The model output should be 1 if constant1 is greater than constant2.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Constant + Constant + Relational Operator (>) على الطرفين", "المخرج 1 لو constant1 > constant2، وغير كده 0.", "النتيجة بتتعرض على Display."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 16,
      "q": "Create a MATLAB SIMULINK model to generate a square wave with an amplitude of 10 from a rectified sinusoidal waveform.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Sine Wave → Abs → Sign → Gain (10)", "أو Sine Wave → Sign → Gain، والمخرج موجة مربعة بمساحة 10.", "Scope للمشاهدة."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 17,
      "q": "Create a MATLAB SIMULINK model to generate a pulse width modulation signal from a sinusoidal waveform.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Sine Wave → Relational Operator (يقارن مع 0) → Gain", "أو Sine Wave + Repeating Sequence ( sawtooth ) مع Relational Operator → PWM.", "Scope للمشاهدة."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 18,
      "q": "Create a MATLAB SIMULINK model to obtain the integration of a sinusoidal waveform, with the input signal and its integration viewed on the same figure.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Sine Wave → Integrator، والاتنين على Mux → Scope.", "أو Sine Wave → Derivative للتفاضل."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 19,
      "q": "Create a MATLAB SIMULINK model to obtain the differentiation of a sinusoidal waveform, with the input signal and its differentiation viewed on the same figure.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Sine Wave → Derivative، والاتنين على Mux → Scope."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 20,
      "q": "Create a MATLAB SIMULINK model to build a sinusoidal waveform from the basic SIMULINK blocks.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["Sine Wave block، أو من الأساس: Clock → Trigonometric Function (sin) → Scope.", "وبتتظبط بالـ Amplitude و Frequency و Phase."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 21,
      "q": "Create a MATLAB SIMULINK model to obtain the current through an RL circuit where R = 10 ohm and L = 0.3 H, connected to a DC supply of 100 V.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["DC 100 V → RL Branch (R = 10 Ω، L = 0.3 H) → Current Measurement → Scope.", "أو R و L على التوالي مع Voltage Measurement."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 22,
      "q": "Create a MATLAB SIMULINK model to obtain the current through an RLC circuit where R = 10 ohm, L = 0.3 H and C = 100 uF, connected to a DC supply of 100 V.",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["DC 100 V → R = 10 Ω، L = 0.3 H، C = 100 µF على التوالي → Current Measurement → Scope."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 23,
      "q": "Create a MATLAB SIMULINK model to obtain the current through an RL circuit where R = 10 ohm and L = 0.3 H, connected to a sinusoidal voltage v(t) = 100 sin(314t + 20).",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["AC Voltage Source: Amplitude 100، Frequency 314 rad/s، Phase 20° → RL (10 Ω، 0.3 H) → Current Measurement → Scope."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    },
    {
      "n": 24,
      "q": "Create a MATLAB SIMULINK model to obtain the current through an RLC circuit where R = 10 ohm, L = 0.3 H and C = 100 uF, connected to a sinusoidal voltage v(t) = 100 sin(314t + 20).",
      "o": [],
      "sec": "شيت (4) ماتلاب",
      "model": ["AC Voltage Source: Amplitude 100، Frequency 314 rad/s، Phase 20° → R = 10 Ω، L = 0.3 H، C = 100 µF → Current Measurement → Scope."],
      "src": "شيت (4) ماتلاب",
      "srcUrl": "https://drive.google.com/file/d/1ow8ygcz-GP1aBLB5njyad5RjBt2iGIJf/view"
    }
  ]
}
,
{
  "id": "pc-control",
  "courseId": "pc-control-basics",
  "name": "أساسيات التحكم بالحاسبات — اختبارات المحاضرات",
  "yearId": "year2",
  "deptId": "mechatronics",
  "count": 48,
  "source": "حل اختبار محاضرة (1-10) PC.pdf",
  "sourceUrl": "https://drive.google.com/drive/folders/1-1nMOtW-gl_ydMMeCo0DReKQ086tkKLl",
  "note": "٤٨ سؤال اختيار من متعدد من اختبارات المحاضرات العشرة، والإجابة الصح متاخدة من ملفات الحل الرسمية (معلّمة بعلامة ✓) مش مكتوبة من عندي. الصفحة بتصحح اختيارك فورًا.",
  "questions": [
    {
      "n": 1,
      "q": "The Pico 2 W is:",
      "o": [
        "A Raspberry Pi computer",
        "A Microcontroller",
        "A Raspberry Pi Microcontroller board",
        "A Raspberry Pi PLC"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 1"
    },
    {
      "n": 2,
      "q": "What is a headless raspberry Pi?",
      "o": [
        "A Raspberry Pi computer set up and operated without a connected monitor, keyboard, or mouse",
        "A Raspberry Pi computer set up without a HAT attached.",
        "A Raspberry Pi computer set up without Headset connected to audio output.",
        "A Raspberry Pi computer set up with only touchscreen attached."
      ],
      "a": 0,
      "sec": "اختبار محاضرة 1"
    },
    {
      "n": 3,
      "q": "Considering Raspberry Pi computers, when W is included in the model name, this means that the device is:",
      "o": [
        "Has an Ethernet port",
        "Does not have an Ethernet port",
        "Has a Wi-Fi connection",
        "Does not have a Wi-Fi connection )1( ‫ اختبار محاضرة‬PC.pdf - Solved                                                        Page 1 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 1"
    },
    {
      "n": 4,
      "q": "The official Pi OS is:",
      "o": [
        "Linux-base OS",
        "Windows-based OS",
        "MacOS-based OS",
        "None of the given"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 1"
    },
    {
      "n": 5,
      "q": "Considering Raspberry Pi computers, when B is included in the model name, this means that the device is:",
      "o": [
        "Has an Ethernet port",
        "Does not have an Ethernet port",
        "Has a Wi-Fi connection",
        "Does not have a Wi-Fi connection )1( ‫ اختبار محاضرة‬PC.pdf - Solved                                               Page 2 of 2"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 1"
    },
    {
      "n": 6,
      "q": "How do you add a new include path in VS Code for C++?",
      "o": [
        "Through the c_cpp_properties.json file",
        "Through the settings.json file",
        "Through the tasks.json file",
        "None of the given"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 7,
      "q": "How do you debug a C++ program in VS Code with specifying some CLI arguments?",
      "o": [
        "Press F5",
        "Use the Run Code action",
        "Configure the launch.json file and press F5",
        "None of the given"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 8,
      "q": "Which of the following is a benefit of using VS Code for C++ development?",
      "o": [
        "Lightweight and flexible",
        "Extensive debugging capabilities",
        "Support for multiple compilers",
        "All of the given )2( ‫ اختبار محاضرة‬PC.pdf - Solved                                                 Page 1 of 2"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 9,
      "q": "What is the purpose of the problemMatcher setting in tasks.json?",
      "o": [
        "To specify the compiler",
        "To specify the build task",
        "To parse build output for errors",
        "None of the above"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 10,
      "q": "How do you open the terminal in VS Code?",
      "o": [
        "View Terminal",
        "Ctrl +`",
        "Terminal > New Terminal",
        "All of the given"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 11,
      "q": "Which of the following can be used as a compiler in VS Code for C++ development?",
      "o": [
        "GCC",
        "Clang",
        "MSVC",
        "All of the given )2( ‫ اختبار محاضرة‬PC.pdf - Solved                                                    Page 2 of 2"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 2"
    },
    {
      "n": 12,
      "q": "What will be the output of the following C++ code? #include <iostream> using namespace std; int main() { int a=5; int b=10; int c; cout<<(c = a-- - ++b)<<\", \"<<b; }",
      "o": [
        "-6, 11",
        "-7, 10",
        "-5, 11",
        "15, 11"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 3"
    },
    {
      "n": 13,
      "q": "What is the output of the following? int b=12; float a=16.4f; c=a*(b+a)/(a-b); cout<<\"result is :\"<< c;",
      "o": [
        "106",
        "104.789",
        "105.8546",
        "103.45"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 3"
    },
    {
      "n": 14,
      "q": "Which of the following is not a comparison operator in C++ language?",
      "o": [
        ">",
        "<=",
        "=",
        "== )3( ‫ اختبار محاضرة‬PC_2.pdf - Solved                                              Page 1 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 3"
    },
    {
      "n": 15,
      "q": "What will be the output of the following C++ code? #include <iostream> using namespace std; int main() { int a=4, b=5, c=7, u=9; int h; h=(int)(u<b)+(a+b--)+2; cout<<h<<\", \"<<b<<\", \"<<(u<b); }",
      "o": [
        "12, 5, 0",
        "11, 4, 0",
        "11, 5, 0",
        "12, 4, False"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 3"
    },
    {
      "n": 16,
      "q": "The correct way of incrementing a variable b is:",
      "o": [
        "++ b ++",
        "b++1",
        "b+=1",
        "b=+1 )3( ‫ اختبار محاضرة‬PC_2.pdf - Solved                                         Page 2 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 3"
    },
    {
      "n": 17,
      "q": "When we need to write code that will be called for execution from several places in a program, we use----",
      "o": [
        "Loops",
        "If statement",
        "Switch statement",
        "Functions or methods"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 4"
    },
    {
      "n": 18,
      "q": "To write a C++ code to accept an integer number from the user, if the number is even the program outputs \"you entered an even number\", if it's odd the program outputs \"You entered an odd number\". for even or odd number the program outputs \"Good Trail\" and ends. Which of the following structure you would use in the program?",
      "o": [
        "if",
        "if-else",
        "if else if",
        "switch"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 4"
    },
    {
      "n": 19,
      "q": "There are two different ways to implement multi selections in C# language. They are",
      "o": [
        "if...else if and switch case",
        "if...else and switch case )4( ‫ اختبار محاضرة‬PC.pdf - Solved                                                  Page 1 of 2"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 4"
    },
    {
      "n": 20,
      "q": "To write a C++ code to display the details of dishes at a restaurant given the number of the dish from the user. Which of the following structure you would use in the program?",
      "o": [
        "if",
        "if-else",
        "if else if",
        "switch )4( ‫ اختبار محاضرة‬PC.pdf - Solved                                                   Page 2 of 2"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 4"
    },
    {
      "n": 21,
      "q": "How many time the loop body is executed?",
      "o": [
        "0",
        "1",
        "Infinite",
        "As the user needs"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 5"
    },
    {
      "n": 22,
      "q": "What happens if the user enter the character R instead of entering a number?",
      "o": [
        "Output: The square of 82 is 6724. Because the ASCII code of R id 82",
        "Output: The square of 0 is 0",
        "The program stops execution and through an exception",
        "Output: Enter a number to calculate its square (0 to quit): Consider the following Main function in a C++ program: #include <iostream> using namespace std; int main() { int countersRange = 10; for (int i=0, j=countersRange; i<=countersRange && j>=0; i++, j--) { cout<< i<< \" \"<< j<<endl; } }"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 5"
    },
    {
      "n": 23,
      "q": "How many lines are printed on the screen by executing the program?",
      "o": [
        "10",
        "5 )5( ‫ اختبار محاضرة‬PC.pdf - Solved                                                  Page 1 of 2",
        "11",
        "20"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 5"
    },
    {
      "n": 24,
      "q": "What is printed in the first line?",
      "o": [
        "0 followed by 19 spaces then 10",
        "19 spaces then 0 then 18 spaces then 10",
        "0 followed by 20 spaces then 10",
        "{0,-20:d}{1,-20:d} 0 10 )5( ‫ اختبار محاضرة‬PC.pdf - Solved                      Page 2 of 2"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 5"
    },
    {
      "n": 25,
      "q": "What is the purpose of function overloading in C++?",
      "o": [
        "To allow a function to be called with different numbers of arguments",
        "To allow a function to be called with different types of arguments",
        "To allow multiple functions to have the same name",
        "All the given"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 6"
    },
    {
      "n": 26,
      "q": "What is the default return type of a function in C++ if no return type is specified?",
      "o": [
        "int",
        "void",
        "double",
        "char"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 6"
    },
    {
      "n": 27,
      "q": "Which of the following is a valid way to define a function that could be called with no arguments?",
      "o": [
        "void foo();",
        "void foo(void);",
        "void foo(int x=0);",
        "all the given )6( ‫ اختبار محاضرة‬PC.pdf - Solved                                                    Page 1 of 2"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 6"
    },
    {
      "n": 28,
      "q": "Which of the following is a valid way to call a function with two integer arguments each with a default value?",
      "o": [
        "foo();",
        "foo(1);",
        "foo(1, 2);",
        "all the given"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 6"
    },
    {
      "n": 29,
      "q": "What is the scope of a variable declared inside a function?",
      "o": [
        "Global scope",
        "Local scope",
        "Block scope",
        "File scope )6( ‫ اختبار محاضرة‬PC.pdf - Solved                                                   Page 2 of 2"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 6"
    },
    {
      "n": 30,
      "q": "Which of the following is a valid way to initialize an array in C/C++?",
      "o": [
        "int arr[] = {1, 2, 3};",
        "int arr[3] = {1, 2, 3};",
        "int arr[3] = {1, 2};",
        "All the given"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 7"
    },
    {
      "n": 31,
      "q": "Which of the following is a valid way to pass an array (arr) to a function in C++?",
      "o": [
        "void foo(int arr[]);",
        "void foo(int *arr);",
        "void foo(int arr[5]);",
        "All of the above"
      ],
      "a": 3,
      "sec": "اختبار محاضرة 7"
    },
    {
      "n": 32,
      "q": "What is the output of the following code? int arr[5] = {1, 2, 3, 4, 5}; cout<<endl<<arr[5];",
      "o": [
        "5",
        "0",
        "Garbage value",
        "Error )7( ‫ اختبار محاضرة‬PC.pdf - Solved                                                       Page 1 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 7"
    },
    {
      "n": 33,
      "q": "Which of the following is a valid way to declare a 2D array in C/C++?",
      "o": [
        "int arr[5][5];",
        "int t[][5] = {{1, 2}, {3, 4}};",
        "int arr[5][];",
        "int arr[][5];"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 7"
    },
    {
      "n": 34,
      "q": "What is the output of the following code? char str[] = \"hello\"; cout<< sizeof(str);",
      "o": [
        "5",
        "6",
        "7",
        "Error )7( ‫ اختبار محاضرة‬PC.pdf - Solved                                                      Page 2 of 2"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 7"
    },
    {
      "n": 35,
      "q": "One of the purposes of the & operator in C/C++ is:",
      "o": [
        "To declare a pointer",
        "To dereference a pointer",
        "To get the memory address of a variable",
        "To assign a value to a variable"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 8"
    },
    {
      "n": 36,
      "q": "What is the output of the following code? int x = 5; int *p = &x; cout<< *p;",
      "o": [
        "Memory address of x",
        "5",
        "Error",
        "Garbage value"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 8"
    },
    {
      "n": 37,
      "q": "What is the difference between int *p and int* p?",
      "o": [
        "int *p declares a pointer to an integer, while int* p declares an integer pointer",
        "int *p and int* p are equivalent",
        "int *p is used for arrays, while int* p is used for single variables",
        "int *p is used for function pointers, while int* p is used for variable pointers )8( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                Page 1 of 2"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 8"
    },
    {
      "n": 38,
      "q": "What is a null pointer in C/C++?",
      "o": [
        "A pointer that points to a valid memory location",
        "A pointer that points to a null character",
        "A pointer that does not point to a valid memory location",
        "A pointer that points to a function"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 8"
    },
    {
      "n": 39,
      "q": "What is the output of the following code? int values[3] = {1, 2, 3}; cout<< *(values+1);",
      "o": [
        "Garbage value",
        "1",
        "2",
        "3 )8( ‫ اختبار محاضرة‬PC.pdf - Solved                                     Page 2 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 8"
    },
    {
      "n": 40,
      "q": "What is the purpose of the GPIO pins on a Raspberry Pi?",
      "o": [
        "To connect to the internet",
        "To connect to a display",
        "To interact with external devices and sensors",
        "To power the Raspberry Pi .‫) لتوصيل والتفاعل مع األجهزة الخارجية والحساسات والمحركات‬GPIO( ‫ ُتستخدم أطراف اإلدخال واإلخراج العامة‬:‫توضيح‬"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 9"
    },
    {
      "n": 41,
      "q": "What is the voltage range for GPIO pins on a Raspberry Pi?",
      "o": [
        "0-3.3V",
        "0-5V",
        "0-10V",
        "0-12V .‫ وتوصيلها بجهد أعلى قد يتسبب في تلف اللوحة‬،‫ فولت فقط‬3.3 ‫ بجهد منطقي‬Raspberry Pi ‫ في لوحة‬GPIO ‫ تعمل أطراف‬:‫توضيح‬"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 9"
    },
    {
      "n": 42,
      "q": "What is the purpose of the pull-up and pull-down resistors on GPIO pins?",
      "o": [
        "To increase the voltage on the pin",
        "To decrease the voltage on the pin",
        "To prevent floating pins and ensure a stable state",
        "To amplify the signal on the pin Floating( ‫) استقرار حالة الطرف عند عدم وجود إشارة وتمنع القراءات العشوائية‬Pull-up / Pull-down( ‫ تضمن مقاومات الرفع والخفض‬:‫توضيح‬ .)state )9( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                               Page 1 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 9"
    },
    {
      "n": 43,
      "q": "What is the difference between GPIO.BCM and GPIO.BOARD numbering schemes?",
      "o": [
        "GPIO.BCM uses physical pin numbers, while GPIO.BOARD uses Broadcom pin numbers",
        "GPIO.BCM uses Broadcom pin numbers, while GPIO.BOARD uses physical pin numbers",
        "GPIO.BCM is used for input, while GPIO.BOARD is used for output",
        "GPIO.BCM is used for output, while GPIO.BOARD is used for input .‫ على الترتيب الفيزيائي لألطراف على اللوحة‬BOARD ‫ بينما يعتمد نظام‬،)Broadcom( ‫ على ترقيم الشريحة المعالجة‬BCM ‫ يعتمد نظام‬:‫توضيح‬ )9( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                             Page 2 of 2"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 9"
    },
    {
      "n": 44,
      "q": "The library libgpiod is used to control GPIO pins and it is based on _____ GPIO device drivers.",
      "o": [
        "Character",
        "Block",
        "Segment",
        "Line .)dev/gpiochipN/ ‫ (مثل‬Character device drivers ‫ في نواة لينكس على مشغالت األجهزة من نوع‬libgpiod ‫ تعتمد مكتبة‬:‫توضيح‬"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 10"
    },
    {
      "n": 45,
      "q": "Raspberry Pi GPIO pins logical numbering is based on the location of the pins on the connector. True or false?",
      "o": [
        "True",
        "False Board( ‫ وليس على موقعها الفيزيائي على الموصل‬،‫) يعتمد على أرقام األطراف في شريحة المعالج‬Logical/BCM( ‫ الترقيم المنطقي‬:‫توضيح‬ .)numbering Consider the following C/C++ code for controlling the activity LED on Raspberry Pi under Pi OS: #include <stdio.h> #include <unistd.h> #include <fcntl.h> int main(int argc, char **argv) { int fd = open(\"/sys/class/leds/ACT/trigger\", O_WRONLY); write(fd, \"none\", 4); close(fd); fd = open(\"/sys/class/leds/ACT/brightness\", O_WRONLY); while (1) { write(fd, \"0\", 1); sleep(1); write(fd, \"1\", 1); sleep(1); } }"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 10"
    },
    {
      "n": 46,
      "q": "What type of GPIO driver does the code use?",
      "o": [
        "Character device driver",
        "Block device driver",
        "Segment device driver",
        "Line device driver"
      ],
      "a": 0,
      "sec": "اختبار محاضرة 10"
    },
    {
      "n": 47,
      "q": "The flag O_WRONLY in the program indicates: )10( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                               Page 1 of 2",
      "o": [
        "Write Read ONLY",
        "Write ONLY",
        "Write Reverse ONLY",
        "W and Read ONLY .)Write Only( ‫ يعني فتح الملف في وضع الكتابة فقط‬O_WRONLY ‫ العلم‬:‫توضيح‬"
      ],
      "a": 1,
      "sec": "اختبار محاضرة 10"
    },
    {
      "n": 48,
      "q": "Consider the following code to control an LED on Raspberry Pi under Pi OS: #include <stdio.h> #include <unistd.h> #include <fcntl.h> int main(int argc, char **argv) { int fd = open(\"/sys/class/leds/ACT/trigger\", O_WRONLY); write(fd, \"timer\", 5); close(fd); fd = open(\"/sys/class/leds/ACT/delay_on\", O_WRONLY); write(fd, \"2000\", 4); close(fd); fd = open(\"/sys/class/leds/ACT/delay_off\", O_WRONLY); write(fd, \"3000\", 4); close(fd); } When the program ends execution, the LED:",
      "o": [
        "Stays turned-off",
        "Stays turned-on",
        "Alternate on-off",
        "None of the given ‫ ثواٍن ) حتى بعد انتهاء‬3( ‫ ثانية) واإلطفاء‬2( ‫ في التبديل بين التشغيل‬LED ‫ لذلك يستمر الـ‬،)Kernel( ‫ ُيدار بواسطة نواة نظام التشغيل‬timer ‫ وضع‬:‫توضيح‬ .‫البرنامج‬ )10( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                                           Page 2 of 2"
      ],
      "a": 2,
      "sec": "اختبار محاضرة 10"
    }
  ]
}
];
