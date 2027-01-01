import type { Quiz, QuizQuestion } from './types';

/* ── اختبارات محاضرات أساسيات التحكم بالحاسبات (PC) ────────────────────────
   الأسئلة والاختيارات والإجابة الصح من ملفات الحل الرسمية
   «حل اختبار محاضرة (1-10) PC.pdf» — نفس اللي في بنك الأسئلة، ما فيش سؤال
   واحد مكتوب من عندنا. كل محاضرة بقت اختبار إلكتروني لوحده بيتصحح فورًا. */

const SOURCE = 'حل اختبار محاضرة (1-10) PC.pdf';

function build(lectureNo: number, rows: { q: string; o: string[]; a: number }[]): Quiz {
  const questions: QuizQuestion[] = rows.map((r, i) => ({
    id: `pc-l${lectureNo}-q${i + 1}`,
    prompt: r.q,
    promptEn: r.q,
    options: r.o,
    correct: r.a,
    /* مفيش شرح هنا: ملف الحل فيه الإجابة الصح بس، من غير تفسير. السؤال
       بيتصحح من غير شرح بدل ما نكتب شرح من عندنا. */
    explanation: '',
    explanationEn: '',
  }));
  return {
    id: `pc-lecture-${lectureNo}`,
    title: `اختبار محاضرة ${lectureNo} — أساسيات التحكم بالحاسبات`,
    titleEn: `Lecture ${lectureNo} test — Fundamentals of PC-based Control`,
    subtitle: `${rows.length} أسئلة اختيار من متعدد من اختبار المحاضرة، بتصحيح فوري`,
    minutes: Math.max(3, rows.length),
    subtitleEn: `${rows.length} multiple-choice questions, graded instantly`,
    course: 'أساسيات التحكم بالحاسبات (PC)',
    courseEn: 'Fundamentals of PC-based Control',
    courseId: 'pc-control-basics',
    kind: 'lecture',
    source: SOURCE,
    defaultLang: 'en',
    questions,
  };
}

const LECTURE_1 = [
  {
    "q": "The Pico 2 W is:",
    "o": [
      "A Raspberry Pi computer",
      "A Microcontroller",
      "A Raspberry Pi Microcontroller board",
      "A Raspberry Pi PLC"
    ],
    "a": 2
  },
  {
    "q": "What is a headless raspberry Pi?",
    "o": [
      "A Raspberry Pi computer set up and operated without a connected monitor, keyboard, or mouse",
      "A Raspberry Pi computer set up without a HAT attached.",
      "A Raspberry Pi computer set up without Headset connected to audio output.",
      "A Raspberry Pi computer set up with only touchscreen attached."
    ],
    "a": 0
  },
  {
    "q": "Considering Raspberry Pi computers, when W is included in the model name, this means that the device is:",
    "o": [
      "Has an Ethernet port",
      "Does not have an Ethernet port",
      "Has a Wi-Fi connection",
      "Does not have a Wi-Fi connection )1( ‫ اختبار محاضرة‬PC.pdf - Solved                                                        Page 1 of 2"
    ],
    "a": 2
  },
  {
    "q": "The official Pi OS is:",
    "o": [
      "Linux-base OS",
      "Windows-based OS",
      "MacOS-based OS",
      "None of the given"
    ],
    "a": 0
  },
  {
    "q": "Considering Raspberry Pi computers, when B is included in the model name, this means that the device is:",
    "o": [
      "Has an Ethernet port",
      "Does not have an Ethernet port",
      "Has a Wi-Fi connection",
      "Does not have a Wi-Fi connection )1( ‫ اختبار محاضرة‬PC.pdf - Solved                                               Page 2 of 2"
    ],
    "a": 0
  }
];

const LECTURE_2 = [
  {
    "q": "How do you add a new include path in VS Code for C++?",
    "o": [
      "Through the c_cpp_properties.json file",
      "Through the settings.json file",
      "Through the tasks.json file",
      "None of the given"
    ],
    "a": 0
  },
  {
    "q": "How do you debug a C++ program in VS Code with specifying some CLI arguments?",
    "o": [
      "Press F5",
      "Use the Run Code action",
      "Configure the launch.json file and press F5",
      "None of the given"
    ],
    "a": 2
  },
  {
    "q": "Which of the following is a benefit of using VS Code for C++ development?",
    "o": [
      "Lightweight and flexible",
      "Extensive debugging capabilities",
      "Support for multiple compilers",
      "All of the given )2( ‫ اختبار محاضرة‬PC.pdf - Solved                                                 Page 1 of 2"
    ],
    "a": 3
  },
  {
    "q": "What is the purpose of the problemMatcher setting in tasks.json?",
    "o": [
      "To specify the compiler",
      "To specify the build task",
      "To parse build output for errors",
      "None of the above"
    ],
    "a": 2
  },
  {
    "q": "How do you open the terminal in VS Code?",
    "o": [
      "View Terminal",
      "Ctrl +`",
      "Terminal > New Terminal",
      "All of the given"
    ],
    "a": 3
  },
  {
    "q": "Which of the following can be used as a compiler in VS Code for C++ development?",
    "o": [
      "GCC",
      "Clang",
      "MSVC",
      "All of the given )2( ‫ اختبار محاضرة‬PC.pdf - Solved                                                    Page 2 of 2"
    ],
    "a": 3
  }
];

const LECTURE_3 = [
  {
    "q": "What will be the output of the following C++ code? #include <iostream> using namespace std; int main() { int a=5; int b=10; int c; cout<<(c = a-- - ++b)<<\", \"<<b; }",
    "o": [
      "-6, 11",
      "-7, 10",
      "-5, 11",
      "15, 11"
    ],
    "a": 0
  },
  {
    "q": "What is the output of the following? int b=12; float a=16.4f; c=a*(b+a)/(a-b); cout<<\"result is :\"<< c;",
    "o": [
      "106",
      "104.789",
      "105.8546",
      "103.45"
    ],
    "a": 2
  },
  {
    "q": "Which of the following is not a comparison operator in C++ language?",
    "o": [
      ">",
      "<=",
      "=",
      "== )3( ‫ اختبار محاضرة‬PC_2.pdf - Solved                                              Page 1 of 2"
    ],
    "a": 2
  },
  {
    "q": "What will be the output of the following C++ code? #include <iostream> using namespace std; int main() { int a=4, b=5, c=7, u=9; int h; h=(int)(u<b)+(a+b--)+2; cout<<h<<\", \"<<b<<\", \"<<(u<b); }",
    "o": [
      "12, 5, 0",
      "11, 4, 0",
      "11, 5, 0",
      "12, 4, False"
    ],
    "a": 1
  },
  {
    "q": "The correct way of incrementing a variable b is:",
    "o": [
      "++ b ++",
      "b++1",
      "b+=1",
      "b=+1 )3( ‫ اختبار محاضرة‬PC_2.pdf - Solved                                         Page 2 of 2"
    ],
    "a": 2
  }
];

const LECTURE_4 = [
  {
    "q": "When we need to write code that will be called for execution from several places in a program, we use----",
    "o": [
      "Loops",
      "If statement",
      "Switch statement",
      "Functions or methods"
    ],
    "a": 3
  },
  {
    "q": "To write a C++ code to accept an integer number from the user, if the number is even the program outputs \"you entered an even number\", if it's odd the program outputs \"You entered an odd number\". for even or odd number the program outputs \"Good Trail\" and ends. Which of the following structure you would use in the program?",
    "o": [
      "if",
      "if-else",
      "if else if",
      "switch"
    ],
    "a": 1
  },
  {
    "q": "There are two different ways to implement multi selections in C# language. They are",
    "o": [
      "if...else if and switch case",
      "if...else and switch case )4( ‫ اختبار محاضرة‬PC.pdf - Solved                                                  Page 1 of 2"
    ],
    "a": 0
  },
  {
    "q": "To write a C++ code to display the details of dishes at a restaurant given the number of the dish from the user. Which of the following structure you would use in the program?",
    "o": [
      "if",
      "if-else",
      "if else if",
      "switch )4( ‫ اختبار محاضرة‬PC.pdf - Solved                                                   Page 2 of 2"
    ],
    "a": 3
  }
];

const LECTURE_5 = [
  {
    "q": "How many time the loop body is executed?",
    "o": [
      "0",
      "1",
      "Infinite",
      "As the user needs"
    ],
    "a": 3
  },
  {
    "q": "What happens if the user enter the character R instead of entering a number?",
    "o": [
      "Output: The square of 82 is 6724. Because the ASCII code of R id 82",
      "Output: The square of 0 is 0",
      "The program stops execution and through an exception",
      "Output: Enter a number to calculate its square (0 to quit): Consider the following Main function in a C++ program: #include <iostream> using namespace std; int main() { int countersRange = 10; for (int i=0, j=countersRange; i<=countersRange && j>=0; i++, j--) { cout<< i<< \" \"<< j<<endl; } }"
    ],
    "a": 1
  },
  {
    "q": "How many lines are printed on the screen by executing the program?",
    "o": [
      "10",
      "5 )5( ‫ اختبار محاضرة‬PC.pdf - Solved                                                  Page 1 of 2",
      "11",
      "20"
    ],
    "a": 2
  },
  {
    "q": "What is printed in the first line?",
    "o": [
      "0 followed by 19 spaces then 10",
      "19 spaces then 0 then 18 spaces then 10",
      "0 followed by 20 spaces then 10",
      "{0,-20:d}{1,-20:d} 0 10 )5( ‫ اختبار محاضرة‬PC.pdf - Solved                      Page 2 of 2"
    ],
    "a": 0
  }
];

const LECTURE_6 = [
  {
    "q": "What is the purpose of function overloading in C++?",
    "o": [
      "To allow a function to be called with different numbers of arguments",
      "To allow a function to be called with different types of arguments",
      "To allow multiple functions to have the same name",
      "All the given"
    ],
    "a": 3
  },
  {
    "q": "What is the default return type of a function in C++ if no return type is specified?",
    "o": [
      "int",
      "void",
      "double",
      "char"
    ],
    "a": 0
  },
  {
    "q": "Which of the following is a valid way to define a function that could be called with no arguments?",
    "o": [
      "void foo();",
      "void foo(void);",
      "void foo(int x=0);",
      "all the given )6( ‫ اختبار محاضرة‬PC.pdf - Solved                                                    Page 1 of 2"
    ],
    "a": 3
  },
  {
    "q": "Which of the following is a valid way to call a function with two integer arguments each with a default value?",
    "o": [
      "foo();",
      "foo(1);",
      "foo(1, 2);",
      "all the given"
    ],
    "a": 3
  },
  {
    "q": "What is the scope of a variable declared inside a function?",
    "o": [
      "Global scope",
      "Local scope",
      "Block scope",
      "File scope )6( ‫ اختبار محاضرة‬PC.pdf - Solved                                                   Page 2 of 2"
    ],
    "a": 1
  }
];

const LECTURE_7 = [
  {
    "q": "Which of the following is a valid way to initialize an array in C/C++?",
    "o": [
      "int arr[] = {1, 2, 3};",
      "int arr[3] = {1, 2, 3};",
      "int arr[3] = {1, 2};",
      "All the given"
    ],
    "a": 3
  },
  {
    "q": "Which of the following is a valid way to pass an array (arr) to a function in C++?",
    "o": [
      "void foo(int arr[]);",
      "void foo(int *arr);",
      "void foo(int arr[5]);",
      "All of the above"
    ],
    "a": 3
  },
  {
    "q": "What is the output of the following code? int arr[5] = {1, 2, 3, 4, 5}; cout<<endl<<arr[5];",
    "o": [
      "5",
      "0",
      "Garbage value",
      "Error )7( ‫ اختبار محاضرة‬PC.pdf - Solved                                                       Page 1 of 2"
    ],
    "a": 2
  },
  {
    "q": "Which of the following is a valid way to declare a 2D array in C/C++?",
    "o": [
      "int arr[5][5];",
      "int t[][5] = {{1, 2}, {3, 4}};",
      "int arr[5][];",
      "int arr[][5];"
    ],
    "a": 0
  },
  {
    "q": "What is the output of the following code? char str[] = \"hello\"; cout<< sizeof(str);",
    "o": [
      "5",
      "6",
      "7",
      "Error )7( ‫ اختبار محاضرة‬PC.pdf - Solved                                                      Page 2 of 2"
    ],
    "a": 1
  }
];

const LECTURE_8 = [
  {
    "q": "One of the purposes of the & operator in C/C++ is:",
    "o": [
      "To declare a pointer",
      "To dereference a pointer",
      "To get the memory address of a variable",
      "To assign a value to a variable"
    ],
    "a": 2
  },
  {
    "q": "What is the output of the following code? int x = 5; int *p = &x; cout<< *p;",
    "o": [
      "Memory address of x",
      "5",
      "Error",
      "Garbage value"
    ],
    "a": 1
  },
  {
    "q": "What is the difference between int *p and int* p?",
    "o": [
      "int *p declares a pointer to an integer, while int* p declares an integer pointer",
      "int *p and int* p are equivalent",
      "int *p is used for arrays, while int* p is used for single variables",
      "int *p is used for function pointers, while int* p is used for variable pointers )8( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                Page 1 of 2"
    ],
    "a": 1
  },
  {
    "q": "What is a null pointer in C/C++?",
    "o": [
      "A pointer that points to a valid memory location",
      "A pointer that points to a null character",
      "A pointer that does not point to a valid memory location",
      "A pointer that points to a function"
    ],
    "a": 2
  },
  {
    "q": "What is the output of the following code? int values[3] = {1, 2, 3}; cout<< *(values+1);",
    "o": [
      "Garbage value",
      "1",
      "2",
      "3 )8( ‫ اختبار محاضرة‬PC.pdf - Solved                                     Page 2 of 2"
    ],
    "a": 2
  }
];

const LECTURE_9 = [
  {
    "q": "What is the purpose of the GPIO pins on a Raspberry Pi?",
    "o": [
      "To connect to the internet",
      "To connect to a display",
      "To interact with external devices and sensors",
      "To power the Raspberry Pi .‫) لتوصيل والتفاعل مع األجهزة الخارجية والحساسات والمحركات‬GPIO( ‫ ُتستخدم أطراف اإلدخال واإلخراج العامة‬:‫توضيح‬"
    ],
    "a": 2
  },
  {
    "q": "What is the voltage range for GPIO pins on a Raspberry Pi?",
    "o": [
      "0-3.3V",
      "0-5V",
      "0-10V",
      "0-12V .‫ وتوصيلها بجهد أعلى قد يتسبب في تلف اللوحة‬،‫ فولت فقط‬3.3 ‫ بجهد منطقي‬Raspberry Pi ‫ في لوحة‬GPIO ‫ تعمل أطراف‬:‫توضيح‬"
    ],
    "a": 0
  },
  {
    "q": "What is the purpose of the pull-up and pull-down resistors on GPIO pins?",
    "o": [
      "To increase the voltage on the pin",
      "To decrease the voltage on the pin",
      "To prevent floating pins and ensure a stable state",
      "To amplify the signal on the pin Floating( ‫) استقرار حالة الطرف عند عدم وجود إشارة وتمنع القراءات العشوائية‬Pull-up / Pull-down( ‫ تضمن مقاومات الرفع والخفض‬:‫توضيح‬ .)state )9( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                               Page 1 of 2"
    ],
    "a": 2
  },
  {
    "q": "What is the difference between GPIO.BCM and GPIO.BOARD numbering schemes?",
    "o": [
      "GPIO.BCM uses physical pin numbers, while GPIO.BOARD uses Broadcom pin numbers",
      "GPIO.BCM uses Broadcom pin numbers, while GPIO.BOARD uses physical pin numbers",
      "GPIO.BCM is used for input, while GPIO.BOARD is used for output",
      "GPIO.BCM is used for output, while GPIO.BOARD is used for input .‫ على الترتيب الفيزيائي لألطراف على اللوحة‬BOARD ‫ بينما يعتمد نظام‬،)Broadcom( ‫ على ترقيم الشريحة المعالجة‬BCM ‫ يعتمد نظام‬:‫توضيح‬ )9( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                             Page 2 of 2"
    ],
    "a": 1
  }
];

const LECTURE_10 = [
  {
    "q": "The library libgpiod is used to control GPIO pins and it is based on _____ GPIO device drivers.",
    "o": [
      "Character",
      "Block",
      "Segment",
      "Line .)dev/gpiochipN/ ‫ (مثل‬Character device drivers ‫ في نواة لينكس على مشغالت األجهزة من نوع‬libgpiod ‫ تعتمد مكتبة‬:‫توضيح‬"
    ],
    "a": 0
  },
  {
    "q": "Raspberry Pi GPIO pins logical numbering is based on the location of the pins on the connector. True or false?",
    "o": [
      "True",
      "False Board( ‫ وليس على موقعها الفيزيائي على الموصل‬،‫) يعتمد على أرقام األطراف في شريحة المعالج‬Logical/BCM( ‫ الترقيم المنطقي‬:‫توضيح‬ .)numbering Consider the following C/C++ code for controlling the activity LED on Raspberry Pi under Pi OS: #include <stdio.h> #include <unistd.h> #include <fcntl.h> int main(int argc, char **argv) { int fd = open(\"/sys/class/leds/ACT/trigger\", O_WRONLY); write(fd, \"none\", 4); close(fd); fd = open(\"/sys/class/leds/ACT/brightness\", O_WRONLY); while (1) { write(fd, \"0\", 1); sleep(1); write(fd, \"1\", 1); sleep(1); } }"
    ],
    "a": 1
  },
  {
    "q": "What type of GPIO driver does the code use?",
    "o": [
      "Character device driver",
      "Block device driver",
      "Segment device driver",
      "Line device driver"
    ],
    "a": 0
  },
  {
    "q": "The flag O_WRONLY in the program indicates: )10( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                               Page 1 of 2",
    "o": [
      "Write Read ONLY",
      "Write ONLY",
      "Write Reverse ONLY",
      "W and Read ONLY .)Write Only( ‫ يعني فتح الملف في وضع الكتابة فقط‬O_WRONLY ‫ العلم‬:‫توضيح‬"
    ],
    "a": 1
  },
  {
    "q": "Consider the following code to control an LED on Raspberry Pi under Pi OS: #include <stdio.h> #include <unistd.h> #include <fcntl.h> int main(int argc, char **argv) { int fd = open(\"/sys/class/leds/ACT/trigger\", O_WRONLY); write(fd, \"timer\", 5); close(fd); fd = open(\"/sys/class/leds/ACT/delay_on\", O_WRONLY); write(fd, \"2000\", 4); close(fd); fd = open(\"/sys/class/leds/ACT/delay_off\", O_WRONLY); write(fd, \"3000\", 4); close(fd); } When the program ends execution, the LED:",
    "o": [
      "Stays turned-off",
      "Stays turned-on",
      "Alternate on-off",
      "None of the given ‫ ثواٍن ) حتى بعد انتهاء‬3( ‫ ثانية) واإلطفاء‬2( ‫ في التبديل بين التشغيل‬LED ‫ لذلك يستمر الـ‬،)Kernel( ‫ ُيدار بواسطة نواة نظام التشغيل‬timer ‫ وضع‬:‫توضيح‬ .‫البرنامج‬ )10( ‫ اختبار محاضرة‬PC.pdf - Solved                                                                                                           Page 2 of 2"
    ],
    "a": 2
  }
];

export const PC_LECTURE_TESTS: Quiz[] = [
  build(1, LECTURE_1), build(2, LECTURE_2), build(3, LECTURE_3), build(4, LECTURE_4), build(5, LECTURE_5), build(6, LECTURE_6), build(7, LECTURE_7), build(8, LECTURE_8), build(9, LECTURE_9), build(10, LECTURE_10),
];
