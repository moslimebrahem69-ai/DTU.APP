// بنك أسئلة مستخرج من ملفات الماتريال في درايف. كل سؤال متسجل من الملف اللي جه منه.
export type BankQuestion = { n: number; q: string; o: string[]; sec: string; a?: number };
export type BankSubject = { id: string; name: string; count: number; source: string; sourceUrl: string; note: string; questions: BankQuestion[] };

export const EXAM_BANK: BankSubject[] = [
  {
    "id": "plc-mcq",
    "name": "PLC والكلاسيك كنترول",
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "عام"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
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
        "sec": "كلاسيك كنترول"
      }
    ]
  }
,
{
  "id": "materials-sheet1",
  "name": "اختيار المواد — شيت عمليات التصنيع",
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
      "sec": "عمليات التصنيع"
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
      "sec": "عمليات التصنيع"
    },
    {
      "n": 3,
      "q": "Sand casting can be used for very large castings",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 4,
      "q": "Investment casting can be used for very complex castings.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 5,
      "q": "Sand casting can be used for thin walls products.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 6,
      "q": "Pressure die casting gives good reproduction of detail",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 7,
      "q": "Pressure die casting or investment casting gives the best finish",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 8,
      "q": "Sand casting can be used for high melting point alloys.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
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
      "sec": "عمليات التصنيع"
    },
    {
      "n": 10,
      "q": "The choice of process depends on the geometric form required for the product.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 11,
      "q": "The cost of all processes increases as the required tolerance is increased.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 12,
      "q": "Riveted are generally meant to be temporary joints.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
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
      "sec": "عمليات التصنيع"
    },
    {
      "n": 14,
      "q": "Planning and shaping produce the least smooth surfaces.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    },
    {
      "n": 15,
      "q": "The required surface finish and dimensional accuracy have no effect on the choice of process or processes.",
      "o": [
        "True",
        "False"
      ],
      "sec": "عمليات التصنيع"
    }
  ]
}
,
{
  "id": "materials-quiz",
  "name": "اختيار المواد — كويز بالإجابات",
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
];
