import { SubjectName } from '../types';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function generateQuizQuestions(subject: SubjectName | string, block: number): QuizQuestion[] {
  const subjLower = (subject || '').toLowerCase();

  if (subjLower.includes('english') || subjLower.includes('إنجليزية')) {
    if (block === 1) {
      return [
      {
        id: 'en-b1-1',
        question: 'Choose the correct spelling word:',
        options: ['Apile', 'Apple', 'Aple', 'Abble'],
        correctIndex: 1,
        explanation: 'The correct spelling is "Apple".'
      },
      {
        id: 'en-b1-2',
        question: 'Which sentence starts with a capital letter and ends with a period?',
        options: [
          'the cat is sleeping.',
          'The cat is sleeping.',
          'the Cat is sleeping',
          'The cat is sleeping'
        ],
        correctIndex: 1,
        explanation: 'Sentences must begin with a capital letter and end with punctuation like a period.'
      },
      {
        id: 'en-b1-3',
        question: 'What is the short vowel sound in "cat" and "bag"?',
        options: ['Short a', 'Short e', 'Short i', 'Short o'],
        correctIndex: 0,
        explanation: '"Cat" and "bag" have the short "a" sound (/æ/).'
      },
      {
        id: 'en-b1-4',
        question: 'Choose the correct plural form of "fish":',
        options: ['Fishes', 'Fishs', 'Fish', 'Fishe'],
        correctIndex: 2,
        explanation: 'The plural of fish is typically "fish" (or fishes in specific scientific contexts).'
      },
      {
        id: 'en-b1-5',
        question: 'Which word is a classroom object?',
        options: ['Banana', 'Sharpener', 'Elephant', 'Mountain'],
        correctIndex: 1,
        explanation: 'A sharpener is a tool used in the classroom.'
      }
    ];
    } else if (block === 2) {
      return [
        {
          id: 'en-b2-1',
          question: 'Choose the correct spelling for the yellow fruit we peel and eat:',
          options: ['Bananna', 'Banana', 'Bannana', 'Banaana'],
          correctIndex: 1,
          explanation: 'The correct spelling is "Banana".'
        },
        {
          id: 'en-b2-2',
          question: 'What do we use to erase pencil marks in our notebooks?',
          options: ['Ruler', 'Eraser', 'Scissors', 'Glue'],
          correctIndex: 1,
          explanation: 'An eraser (or rubber) is used to remove pencil writing.'
        },
        {
          id: 'en-b2-3',
          question: 'Which word describes a family member?',
          options: ['School', 'Aunt', 'Pencil', 'Table'],
          correctIndex: 1,
          explanation: '"Aunt" is a member of the family.'
        },
        {
          id: 'en-b2-4',
          question: 'Choose the correct spelling word for a room where we sleep:',
          options: ['Bedrom', 'Bedroom', 'Badroom', 'Bed-room'],
          correctIndex: 1,
          explanation: 'The correct spelling is "Bedroom".'
        }
      ];
    } else {
      // Block 3 & 4 / Cumulative English
      return [
        {
          id: 'en-b3-1',
          question: 'Which word is part of the Spelling Bee list for Block 3?',
          options: ['Elephant', 'Spelling', 'Animal', 'Computer'],
          correctIndex: 2,
          explanation: '"Animal" is a core vocabulary word in Unit 5.'
        },
        {
          id: 'en-b3-2',
          question: 'What is the plural of "child"?',
          options: ['Childs', 'Children', 'Childes', 'Child'],
          correctIndex: 1,
          explanation: 'The irregular plural of child is "Children".'
        },
        {
          id: 'en-b3-3',
          question: 'Choose the correct preposition: "The cat is ___ the table."',
          options: ['on', 'in', 'at', 'to'],
          correctIndex: 0,
          explanation: 'We say "on the table" when an object rests on a surface.'
        },
        {
          id: 'en-b3-4',
          question: 'Which word rhymes with "sun"?',
          options: ['Cat', 'Run', 'Dog', 'Pen'],
          correctIndex: 1,
          explanation: '"Run" rhymes with "sun" (both end in -un).'
        }
      ];
    }
  }

  if (subjLower.includes('math') || subjLower.includes('رياضيات')) {
    if (block === 1) {
      return [
        {
          id: 'm-b1-1',
          question: 'What number comes after 49?',
          options: ['48', '50', '60', '40'],
          correctIndex: 1,
          explanation: 'Counting forward: 47, 48, 49, 50.'
        },
        {
          id: 'm-b1-2',
          question: 'What is 25 + 10?',
          options: ['30', '35', '45', '25'],
          correctIndex: 1,
          explanation: '25 + 10 = 35.'
        },
        {
          id: 'm-b1-3',
          question: 'Which symbol makes this correct: 42 ___ 24',
          options: ['<', '>', '='],
          correctIndex: 1,
          explanation: '42 is greater than 24, so we use >.'
        },
        {
          id: 'm-b1-4',
          question: 'What is the value of the digit 7 in 74?',
          options: ['7', '70', '4', '14'],
          correctIndex: 1,
          explanation: 'In 74, 7 is in the tens place, representing 70.'
        }
      ];
    } else if (block === 2) {
      return [
        {
          id: 'm-b2-1',
          question: 'What is 50 - 15?',
          options: ['35', '45', '40', '30'],
          correctIndex: 0,
          explanation: '50 - 15 = 35.'
        },
        {
          id: 'm-b2-2',
          question: 'Count by 5s: 10, 15, 20, __',
          options: ['22', '24', '25', '30'],
          correctIndex: 2,
          explanation: 'Counting by 5s after 20 gives 25.'
        },
        {
          id: 'm-b2-3',
          question: 'How many sides does a triangle have?',
          options: ['2', '3', '4', '5'],
          correctIndex: 1,
          explanation: 'A triangle has 3 straight sides.'
        },
        {
          id: 'm-b2-4',
          question: 'What is 18 + 12?',
          options: ['28', '30', '32', '40'],
          correctIndex: 1,
          explanation: '18 + 12 = 30.'
        }
      ];
    } else {
      return [
        {
          id: 'm-b3-1',
          question: 'What is 40 + 35?',
          options: ['65', '70', '75', '80'],
          correctIndex: 2,
          explanation: '40 + 35 = 75.'
        },
        {
          id: 'm-b3-2',
          question: 'Which number is even?',
          options: ['13', '21', '36', '45'],
          correctIndex: 2,
          explanation: '36 ends in 6, which is an even number.'
        },
        {
          id: 'm-b3-3',
          question: 'If you have 3 boxes with 5 pencils in each, how many pencils in total?',
          options: ['8', '12', '15', '20'],
          correctIndex: 2,
          explanation: '3 groups of 5 equals 15 (3 x 5 = 15).'
        },
        {
          id: 'm-b3-4',
          question: 'What time is shown when the short hand is on 3 and long hand is on 12?',
          options: ['12:03', '3:00', '3:12', '12:15'],
          correctIndex: 1,
          explanation: 'When the short hand is on 3 and long hand is on 12, it is exactly 3:00.'
        }
      ];
    }
  }

  if (subjLower.includes('arabic') || subjLower.includes('عربي')) {
    return [
      {
        id: 'ar-1',
        question: 'ما هو نوع التاء في كلمة "معلمة"؟',
        options: ['تاء مفتوحة', 'تاء مربوطة', 'هاء', 'همزة'],
        correctIndex: 1,
        explanation: 'كلمة معلمة تنتهي بتاء مربوطة (ة).'
      },
      {
        id: 'ar-2',
        question: 'اختر اسم الإشارة المناسب: "___ ولد مهذب"',
        options: ['هذه', 'هذا', 'هؤلاء', 'هتان'],
        correctIndex: 1,
        explanation: 'نقول "هذا ولد مهذب" لأن الولد مفرد مذكر.'
      },
      {
        id: 'ar-3',
        question: 'مضاد كلمة "طويل" هو:',
        options: ['قصير', 'كبير', 'جميل', 'سريع'],
        correctIndex: 0,
        explanation: 'عكس كلمة طويل هو قصير.'
      },
      {
        id: 'ar-4',
        question: 'ما هي الحروف الهجائية التي تقبل ال التعريف وتُنطق ولا تُكتب؟',
        options: ['الحروف القمرية', 'الحروف الشمسيّة', 'حروف المد', 'حروف العطف'],
        correctIndex: 1,
        explanation: 'الحروف الشمسية تُدغم فيها لام "ال" ولا تُنطق.'
      }
    ];
  }

  if (subjLower.includes('science') || subjLower.includes('ساينس') || subjLower.includes('علوم')) {
    return [
      {
        id: 'sci-1',
        question: 'What do animals need to survive in their habitat?',
        options: ['Water, food, and shelter', 'Only video games', 'Plastic toys', 'Cars and roads'],
        correctIndex: 0,
        explanation: 'All living animals need water, food, air, and shelter.'
      },
      {
        id: 'sci-2',
        question: 'Which part of a plant absorbs water from the soil?',
        options: ['Leaves', 'Flowers', 'Roots', 'Stem'],
        correctIndex: 2,
        explanation: 'Roots grow underground and absorb water and nutrients.'
      },
      {
        id: 'sci-3',
        question: 'Which animal lives in an aquatic (water) habitat?',
        options: ['Camel', 'Fish', 'Lion', 'Monkey'],
        correctIndex: 1,
        explanation: 'Fish live in water and breathe using gills.'
      },
      {
        id: 'sci-4',
        question: 'What do plants need to make their own food?',
        options: ['Sunlight, water, and air', 'Milk and juice', 'Candy and chocolate', 'Paper and glue'],
        correctIndex: 0,
        explanation: 'Plants use sunlight, water, and carbon dioxide for photosynthesis.'
      }
    ];
  }

  if (subjLower.includes('social') || subjLower.includes('دراسات')) {
    return [
      {
        id: 'soc-1',
        question: 'What are the main directions on a compass rose?',
        options: ['North, South, East, West', 'Up, Down, Left, Right', 'Front, Back, Side, Center', 'Red, Blue, Green, Yellow'],
        correctIndex: 0,
        explanation: 'The four cardinal directions are North, South, East, and West.'
      },
      {
        id: 'soc-2',
        question: 'What shows us directions on a map?',
        options: ['Compass Rose', 'Ruler', 'Thermometer', 'Clock'],
        correctIndex: 0,
        explanation: 'A compass rose is a figure on a map used to display orientation.'
      },
      {
        id: 'soc-3',
        question: 'Where do we go to learn and study?',
        options: ['School', 'Supermarket', 'Park', 'Hospital'],
        correctIndex: 0,
        explanation: 'School is the place where students go to learn.'
      }
    ];
  }

  if (subjLower.includes('french') || subjLower.includes('فرنش') || subjLower.includes('فرنسي')) {
    return [
      {
        id: 'fr-1',
        question: 'How do you say "Hello" in French?',
        options: ['Au revoir', 'Bonjour', 'Merci', 'S’il vous plaît'],
        correctIndex: 1,
        explanation: '"Bonjour" means Good morning / Hello in French.'
      },
      {
        id: 'fr-2',
        question: 'What is the number "3" in French?',
        options: ['Un', 'Deux', 'Trois', 'Quatre'],
        correctIndex: 2,
        explanation: '3 in French is "Trois".'
      },
      {
        id: 'fr-3',
        question: 'What does "qu’est-ce que tu as?" mean?',
        options: ['What do you have? (expressing sensations)', 'Where are you going?', 'What is your name?', 'How old are you?'],
        correctIndex: 0,
        explanation: '"Qu’est-ce que tu as?" is used to ask what someone has or how they feel.'
      }
    ];
  }

  if (subjLower.includes('ict') || subjLower.includes('تكنولوجيا')) {
    return [
      {
        id: 'ict-1',
        question: 'What device do we use to store files and move them between computers?',
        options: ['Flash drive (USB)', 'Mouse pad', 'Keyboard cable', 'Monitor screen'],
        correctIndex: 0,
        explanation: 'A flash drive is a portable storage device.'
      },
      {
        id: 'ict-2',
        question: 'Which software is used to make spreadsheets and surveys in Microsoft Office?',
        options: ['Microsoft Excel', 'Paint', 'Notepad', 'Calculator'],
        correctIndex: 0,
        explanation: 'Microsoft Excel is used for tables, charts, and spreadsheets.'
      }
    ];
  }

  // Default general quiz
  return [
    {
      id: 'gen-1',
      question: `Review question for ${subject}:`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      explanation: 'Core concept review item.'
    },
    {
      id: 'gen-2',
      question: `Practice test item for ${subject}:`,
      options: ['Correct Choice', 'Incorrect 1', 'Incorrect 2', 'Incorrect 3'],
      correctIndex: 0,
      explanation: 'Curriculum standard mastery.'
    }
  ];
}
