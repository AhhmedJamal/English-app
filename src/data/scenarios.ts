export interface VocabWord {
  en: string;
  ipa: string;
  ar: string;
  example: string;
  exampleAr: string;
}

export interface DailySentence {
  en: string;
  ar: string;
  tag: string;
}

export interface RoleCharacter {
  name: string;
  nameAr: string;
  avatar: string;
  color: string;
}

export interface DialogueLine {
  speaker: "A" | "B";
  en: string;
  ar: string;
}

export interface Scenario {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  level: string;
  levelEn: string;
  descriptionAr: string;
  color: string;
  words: VocabWord[];
  sentences: DailySentence[];
  roles: {
    A: RoleCharacter;
    B: RoleCharacter;
  };
  dialogue: DialogueLine[];
}

export const SCENARIOS: Scenario[] = [
  {
    "id": "cafe",
    "icon": "☕",
    "titleAr": "في الكافيه",
    "titleEn": "At the Coffee Shop",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "طلب القهوة والمشروبات، تحديد الحجم، والدفع.",
    "color": "#d97706",
    "words": [
      {
        "en": "Menu",
        "ipa": "مينيو",
        "ar": "قائمة الطعام/المشروبات",
        "example": "Could I see the menu, please?",
        "exampleAr": "هل يمكنني رؤية القائمة، من فضلك؟"
      },
      {
        "en": "Iced coffee",
        "ipa": "آيست كوفي",
        "ar": "قهوة مثلجة",
        "example": "I'll have a medium iced coffee.",
        "exampleAr": "سآخذ قهوة مثلجة حجم وسط."
      },
      {
        "en": "To go / Takeaway",
        "ipa": "تو جو / تيك أواي",
        "ar": "تيك أواي (للخارج)",
        "example": "Is this for here or to go?",
        "exampleAr": "هل هذا للجلوس هنا أم للخارج (تيك أواي)؟"
      },
      {
        "en": "Pastry",
        "ipa": "بيستري",
        "ar": "معجنات / كرواسون",
        "example": "Do you have any fresh pastries?",
        "exampleAr": "هل لديكم أي معجنات طازجة؟"
      },
      {
        "en": "Receipt",
        "ipa": "ريسيت",
        "ar": "إيصال الدفع",
        "example": "Would you like your receipt?",
        "exampleAr": "هل تريد إيصال الدفع الخاص بك؟"
      },
      {
        "en": "Oat milk",
        "ipa": "أوت ميلك",
        "ar": "حليب الشوفان",
        "example": "Can I get oat milk instead of regular milk?",
        "exampleAr": "هل يمكنني أخذ حليب الشوفان بدلاً من الحليب العادي؟"
      },
      {
        "en": "Decaf",
        "ipa": "ديكاف",
        "ar": "خالي من الكافيين",
        "example": "I'd like a decaf cappuccino.",
        "exampleAr": "أود الحصول على كابتشينو خالي من الكافيين."
      },
      {
        "en": "Change",
        "ipa": "تشينج",
        "ar": "الباقي (فكة)",
        "example": "Keep the change, thank you!",
        "exampleAr": "احتفظ بالباقي، شكراً لك!"
      }
    ],
    "sentences": [
      {
        "en": "Can I get a medium iced latte, please?",
        "ar": "ممكن آخذ لاتيه مثلج وسط، من فضلك؟",
        "tag": "الطلب"
      },
      {
        "en": "Is that for here or to go?",
        "ar": "هل هذا للجلوس هنا أم للخارج (تيك أواي)؟",
        "tag": "سؤال الكاشير"
      },
      {
        "en": "Could you make it with less sugar?",
        "ar": "هل يمكنك عمله بسكر أقل؟",
        "tag": "تخصيص الطلب"
      },
      {
        "en": "Do you have Wi-Fi here?",
        "ar": "هل يوجد واي فاي هنا؟",
        "tag": "استفسار"
      },
      {
        "en": "Can I pay by card or cash only?",
        "ar": "هل أستطيع الدفع بالبطاقة أم كاش فقط؟",
        "tag": "الدفع"
      },
      {
        "en": "That'll be six dollars and fifty cents.",
        "ar": "الحساب 6 دولارات و50 سنتاً.",
        "tag": "الدفع"
      }
    ],
    "roles": {
      "A": {
        "name": "Barista",
        "nameAr": "الباريستا",
        "avatar": "🧑‍🍳",
        "color": "#d97706"
      },
      "B": {
        "name": "Customer",
        "nameAr": "العميل",
        "avatar": "🙋",
        "color": "#2563eb"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good morning! Welcome to Bean & Brew. What can I get for you today?",
        "ar": "صباح الخير! أهلاً بك في بين آند برو. ماذا تحب أن تطلب اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Hi! Can I get an iced caramel latte, please?",
        "ar": "أهلاً! ممكن آخذ آيس كراميل لاتيه، من فضلك؟"
      },
      {
        "speaker": "A",
        "en": "Sure thing. What size would you like — small, medium, or large?",
        "ar": "بالتأكيد. أي حجم تفضل — صغير، وسط، أم كبير؟"
      },
      {
        "speaker": "B",
        "en": "Medium, please. And could you make it with oat milk?",
        "ar": "وسط، من فضلك. وهل يمكنك عمله بحليب الشوفان؟"
      },
      {
        "speaker": "A",
        "en": "Of course! Anything to eat with that? Our chocolate croissants just came out.",
        "ar": "بالطبع! هل تريد شيئاً للأكل معه؟ كرواسون الشوكولاتة خرج للتو من الفرن."
      },
      {
        "speaker": "B",
        "en": "Oh, that sounds delicious. I'll take one croissant, please.",
        "ar": "أوه، هذا يبدو لذيذاً. سآخذ كرواسون واحداً من فضلك."
      },
      {
        "speaker": "A",
        "en": "Great choice. Is this for here or to go?",
        "ar": "اختيار رائع. هل هذا للجلوس هنا أم للخارج؟"
      },
      {
        "speaker": "B",
        "en": "To go, please. Can I pay by card?",
        "ar": "للخارج، من فضلك. هل يمكنني الدفع بالبطاقة؟"
      },
      {
        "speaker": "A",
        "en": "Yes, just tap your card right here. Your total is $8.50.",
        "ar": "نعم، فقط مرر بطاقتك هنا. المجموع 8.50 دولار."
      },
      {
        "speaker": "B",
        "en": "Done. Thank you so much!",
        "ar": "تم. شكراً جزيلاً لك!"
      },
      {
        "speaker": "A",
        "en": "You're welcome! Your order will be ready at the counter in a minute.",
        "ar": "على الرحب والسعة! طلبك سيكون جاهزاً عند الكاونتر خلال دقيقة."
      }
    ]
  },
  {
    "id": "restaurant",
    "icon": "🍽️",
    "titleAr": "في المطعم",
    "titleEn": "At a Restaurant",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "حجز طاولة، طلب الطعام، السؤال عن الأطباق، وطلب الفاتورة.",
    "color": "#e11d48",
    "words": [
      {
        "en": "Reservation",
        "ipa": "ريزيرفيشن",
        "ar": "حجز مسبق",
        "example": "We have a reservation for two at 7 PM.",
        "exampleAr": "لدينا حجز لشخصين الساعة 7 مساءً."
      },
      {
        "en": "Appetizer",
        "ipa": "أبيتايزر",
        "ar": "مقبلات",
        "example": "Would you like to start with an appetizer?",
        "exampleAr": "هل تود البدء بالمقبلات؟"
      },
      {
        "en": "Main course",
        "ipa": "مين كورس",
        "ar": "الطبق الرئيسي",
        "example": "For my main course, I'll have the grilled chicken.",
        "exampleAr": "للطبق الرئيسي، سآخذ الدجاج المشوي."
      },
      {
        "en": "Allergic",
        "ipa": "أليرجيك",
        "ar": "لديه حساسية من",
        "example": "I'm allergic to peanuts.",
        "exampleAr": "لدي حساسية من الفول السوداني."
      },
      {
        "en": "Spicy",
        "ipa": "سبايسي",
        "ar": "حار / مشطشط",
        "example": "Is this dish very spicy?",
        "exampleAr": "هل هذا الطبق حار جداً؟"
      },
      {
        "en": "Check / Bill",
        "ipa": "تشيك / بيل",
        "ar": "الفاتورة / الحساب",
        "example": "Could we have the check, please?",
        "exampleAr": "هل يمكننا الحصول على الفاتورة، من فضلك؟"
      },
      {
        "en": "Recommendation",
        "ipa": "ريكومينديشن",
        "ar": "توصية / اقتراح",
        "example": "What do you recommend here?",
        "exampleAr": "بماذا تنصحني هنا؟"
      },
      {
        "en": "Dessert",
        "ipa": "ديزيرت",
        "ar": "الحلوى",
        "example": "Let's share a chocolate cake for dessert.",
        "exampleAr": "دعنا نتشارك كعكة الشوكولاتة للتحلية."
      }
    ],
    "sentences": [
      {
        "en": "A table for two, please.",
        "ar": "طاولة لشخصين، من فضلك.",
        "tag": "الوصول"
      },
      {
        "en": "What do you recommend?",
        "ar": "بماذا تنصحني (ما أفضل طبق هنا)؟",
        "tag": "الطلب"
      },
      {
        "en": "We need a few more minutes to decide.",
        "ar": "نحتاج بضع دقائق إضافية لنقرر.",
        "tag": "الطلب"
      },
      {
        "en": "Excuse me, could we get some water?",
        "ar": "لو سمحت، هل يمكننا الحصول على بعض الماء؟",
        "tag": "أثناء الأكل"
      },
      {
        "en": "Everything was delicious, thank you!",
        "ar": "كل شيء كان لذيذاً، شكراً لك!",
        "tag": "مجاملة"
      },
      {
        "en": "Could we have the check, please?",
        "ar": "ممكن الحساب، من فضلك؟",
        "tag": "الدفع"
      }
    ],
    "roles": {
      "A": {
        "name": "Waiter",
        "nameAr": "النادل (الجرسون)",
        "avatar": "🤵",
        "color": "#e11d48"
      },
      "B": {
        "name": "Guest",
        "nameAr": "الضيف",
        "avatar": "😋",
        "color": "#0284c7"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good evening! Do you have a reservation?",
        "ar": "مساء الخير! هل لديك حجز مسبق؟"
      },
      {
        "speaker": "B",
        "en": "No, I don't. Do you have a table for one?",
        "ar": "لا، ليس لدي. هل توجد طاولة لشخص واحد؟"
      },
      {
        "speaker": "A",
        "en": "Yes, right this way by the window. Here is the menu.",
        "ar": "نعم، تفضل من هنا بجانب النافذة. هذه هي القائمة."
      },
      {
        "speaker": "B",
        "en": "Thank you. What do you recommend for the main course?",
        "ar": "شكراً لك. بماذا تنصحني للطبق الرئيسي؟"
      },
      {
        "speaker": "A",
        "en": "Our grilled salmon and the steak pasta are very popular.",
        "ar": "السلمون المشوي ومكرونة الستيك مشهوران جداً هنا."
      },
      {
        "speaker": "B",
        "en": "I'll have the grilled salmon, please. Is it spicy?",
        "ar": "سآخذ السلمون المشوي، من فضلك. هل هو حار؟"
      },
      {
        "speaker": "A",
        "en": "Not at all, it's cooked with lemon and herbs. Anything to drink?",
        "ar": "أبداً، إنه مطبوخ بالليمون والأعشاب. هل تريد شيئاً للشرب؟"
      },
      {
        "speaker": "B",
        "en": "Just sparkling water with ice, please.",
        "ar": "فقط مياه فوارة مع ثلج، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Got it. I'll bring your drink right away.",
        "ar": "مفهوم. سأحضر مشروبك حالاً."
      },
      {
        "speaker": "B",
        "en": "Wait, could I also get the check right after the meal? I'm in a bit of a hurry.",
        "ar": "انتظر، هل يمكنني أيضاً الحصول على الحساب فور انتهاء الوجبة؟ أنا مستعجل قليلاً."
      },
      {
        "speaker": "A",
        "en": "No problem at all! I'll make sure your order comes out quickly.",
        "ar": "لا مشكلة إطلاقاً! سأحرص على أن يخرج طلبك بسرعة."
      }
    ]
  },
  {
    "id": "smalltalk",
    "icon": "🤝",
    "titleAr": "التعارف والدردشة اليومية",
    "titleEn": "Meeting Someone New",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "التعريف بنفسك، السؤال عن العمل والهوايات، وتكوين صداقات جديدة.",
    "color": "#10b981",
    "words": [
      {
        "en": "Nice to meet you",
        "ipa": "نايس تو ميت يو",
        "ar": "تشرفت بمعرفتك",
        "example": "Hi, I'm Omar. Nice to meet you!",
        "exampleAr": "أهلاً، أنا عمر. تشرفت بمعرفتك!"
      },
      {
        "en": "Hometown",
        "ipa": "هوم تاون",
        "ar": "مسقط الرأس / بلدك",
        "example": "Where is your hometown?",
        "exampleAr": "أين مسقط رأسك (بلدك)؟"
      },
      {
        "en": "Hobby",
        "ipa": "هوبي",
        "ar": "هواية",
        "example": "What are your hobbies?",
        "exampleAr": "ما هي هواياتك؟"
      },
      {
        "en": "Free time",
        "ipa": "فري تايم",
        "ar": "وقت الفراغ",
        "example": "What do you do in your free time?",
        "exampleAr": "ماذا تفعل في وقت فراغك؟"
      },
      {
        "en": "Keep in touch",
        "ipa": "كيب إن تاتش",
        "ar": "ابقَ على تواصل",
        "example": "Let's exchange numbers and keep in touch.",
        "exampleAr": "دعنا نتبادل الأرقام ونبقَ على تواصل."
      },
      {
        "en": "Software engineer",
        "ipa": "سوفت وير إنجينير",
        "ar": "مهندس برمجيات",
        "example": "I work as a software engineer.",
        "exampleAr": "أعمل كمهندس برمجيات."
      },
      {
        "en": "Weekend",
        "ipa": "ويك إند",
        "ar": "عطلة نهاية الأسبوع",
        "example": "Any plans for the weekend?",
        "exampleAr": "هل لديك أي خطط لعطلة نهاية الأسبوع؟"
      },
      {
        "en": "Sounds great",
        "ipa": "ساوندز جريت",
        "ar": "يبدو رائعاً",
        "example": "Coffee on Saturday? Sounds great!",
        "exampleAr": "قهوة يوم السبت؟ يبدو رائعاً!"
      }
    ],
    "sentences": [
      {
        "en": "What do you do for a living?",
        "ar": "ما هي مهنتك (بماذا تعمل)؟",
        "tag": "العمل"
      },
      {
        "en": "How long have you lived here?",
        "ar": "منذ متى وأنت تعيش هنا؟",
        "tag": "تعارف"
      },
      {
        "en": "What do you like to do in your free time?",
        "ar": "ماذا تحب أن تفعل في وقت فراغك؟",
        "tag": "هوايات"
      },
      {
        "en": "It was really nice talking to you!",
        "ar": "كان من اللطيف حقاً التحدث معك!",
        "tag": "وداع"
      },
      {
        "en": "Let's stay in touch!",
        "ar": "دعنا نبقَ على تواصل!",
        "tag": "وداع"
      },
      {
        "en": "Do you have any plans for the weekend?",
        "ar": "هل لديك أي خطط لعطلة نهاية الأسبوع؟",
        "tag": "دردشة"
      }
    ],
    "roles": {
      "A": {
        "name": "Alex",
        "nameAr": "أليكس",
        "avatar": "🧑‍💻",
        "color": "#10b981"
      },
      "B": {
        "name": "Sam",
        "nameAr": "سام",
        "avatar": "😊",
        "color": "#8b5cf6"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hey there! I don't think we've met yet. I'm Alex.",
        "ar": "مرحباً! لا أعتقد أننا التقينا من قبل. أنا أليكس."
      },
      {
        "speaker": "B",
        "en": "Hi Alex! I'm Sam. Nice to meet you.",
        "ar": "أهلاً أليكس! أنا سام. تشرفت بمعرفتك."
      },
      {
        "speaker": "A",
        "en": "Nice to meet you too, Sam. Are you new to the neighborhood?",
        "ar": "تشرفت بمعرفتك أيضاً يا سام. هل أنت جديد في الحي؟"
      },
      {
        "speaker": "B",
        "en": "Yeah, I just moved here last month from Cairo.",
        "ar": "نعم، لقد انتقلت إلى هنا الشهر الماضي فقط من القاهرة."
      },
      {
        "speaker": "A",
        "en": "Oh, awesome! How are you liking it so far?",
        "ar": "أوه، رائع! كيف تجد المكان حتى الآن؟"
      },
      {
        "speaker": "B",
        "en": "I love it! Everyone has been super friendly. What do you do for a living?",
        "ar": "أحببته جداً! الجميع هنا ودودون للغاية. بماذا تعمل؟"
      },
      {
        "speaker": "A",
        "en": "I'm a graphic designer. I mostly work from home. How about you?",
        "ar": "أنا مصمم جرافيك. أعمل غالباً من المنزل. وماذا عنك؟"
      },
      {
        "speaker": "B",
        "en": "I work in marketing at a tech company downtown.",
        "ar": "أعمل في التسويق في شركة تقنية في وسط المدينة."
      },
      {
        "speaker": "A",
        "en": "That's cool! If you ever want to grab coffee or explore the city, let me know.",
        "ar": "هذا رائع! إذا أردت يوماً شرب القهوة أو استكشاف المدينة، أخبرني."
      },
      {
        "speaker": "B",
        "en": "I'd love that! Let's exchange numbers and keep in touch.",
        "ar": "سأحب ذلك! دعنا نتبادل الأرقام ونبقَ على تواصل."
      }
    ]
  },
  {
    "id": "shopping",
    "icon": "🛍️",
    "titleAr": "التسوق والملابس",
    "titleEn": "Shopping for Clothes",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "السؤال عن المقاسات والألوان، غرفة القياس، والتخفيضات.",
    "color": "#9333ea",
    "words": [
      {
        "en": "Fitting room",
        "ipa": "فيتينج روم",
        "ar": "غرفة القياس",
        "example": "Where is the fitting room?",
        "exampleAr": "أين غرفة القياس؟"
      },
      {
        "en": "Size",
        "ipa": "سايز",
        "ar": "مقاس",
        "example": "Do you have this in a larger size?",
        "exampleAr": "هل لديكم هذا بمقاس أكبر؟"
      },
      {
        "en": "Try on",
        "ipa": "تراي أون",
        "ar": "يقيس (ملابس)",
        "example": "Can I try this jacket on?",
        "exampleAr": "هل يمكنني قياس هذا الجاكيت؟"
      },
      {
        "en": "Discount / Sale",
        "ipa": "ديسكاونت / سيل",
        "ar": "خصم / تخفيض",
        "example": "Is this shirt on sale?",
        "exampleAr": "هل هذا القميص عليه تخفيض؟"
      },
      {
        "en": "Refund",
        "ipa": "ريفاند",
        "ar": "استرجاع المبلغ",
        "example": "Can I get a refund if it doesn't fit?",
        "exampleAr": "هل يمكنني استرجاع المبلغ إذا لم يناسبني؟"
      },
      {
        "en": "Tight",
        "ipa": "تايت",
        "ar": "ضيق",
        "example": "These jeans are a little too tight.",
        "exampleAr": "هذا الجينز ضيق قليلاً."
      },
      {
        "en": "Loose",
        "ipa": "لوس",
        "ar": "واسع / فضفاض",
        "example": "I prefer a looser fit.",
        "exampleAr": "أفضل المقاس الفضفاض أكثر."
      },
      {
        "en": "Browsing",
        "ipa": "براوزينج",
        "ar": "أتفرج فقط",
        "example": "I'm just browsing, thanks.",
        "exampleAr": "أنا أتفرج فقط، شكراً."
      }
    ],
    "sentences": [
      {
        "en": "I'm just looking around, thank you.",
        "ar": "أنا أتفرج فقط، شكراً لك.",
        "tag": "دخول المحل"
      },
      {
        "en": "Do you have this in medium?",
        "ar": "هل يوجد من هذا مقاس وسط؟",
        "tag": "المقاس"
      },
      {
        "en": "Where are the fitting rooms?",
        "ar": "أين غرف القياس؟",
        "tag": "القياس"
      },
      {
        "en": "Does this come in another color?",
        "ar": "هل يتوفر هذا بلون آخر؟",
        "tag": "الألوان"
      },
      {
        "en": "How much is this?",
        "ar": "بكم هذا؟",
        "tag": "السعر"
      },
      {
        "en": "What is your return policy?",
        "ar": "ما هي سياسة الاسترجاع لديكم؟",
        "tag": "الشراء"
      }
    ],
    "roles": {
      "A": {
        "name": "Shop Assistant",
        "nameAr": "البائع",
        "avatar": "🧑‍💼",
        "color": "#9333ea"
      },
      "B": {
        "name": "Shopper",
        "nameAr": "المتسوق",
        "avatar": "🛍️",
        "color": "#0ea5e9"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hi! Welcome in. Let me know if you need help finding anything.",
        "ar": "أهلاً! مرحباً بك. أخبرني إذا كنت بحاجة لمساعدة في إيجاد أي شيء."
      },
      {
        "speaker": "B",
        "en": "Thanks! Actually, I'm looking for a casual jacket.",
        "ar": "شكراً! في الحقيقة، أنا أبحث عن جاكيت كاجوال."
      },
      {
        "speaker": "A",
        "en": "We have a new collection right over here. What size do you wear?",
        "ar": "لدينا تشكيلة جديدة هنا تماماً. ما المقاس الذي ترتديه؟"
      },
      {
        "speaker": "B",
        "en": "Usually a large. I really like this navy blue one. Can I try it on?",
        "ar": "عادةً مقاس كبير (Large). أعجبني هذا الأزرق الكحلي جداً. هل يمكنني قياسه؟"
      },
      {
        "speaker": "A",
        "en": "Of course! The fitting rooms are in the back on the left.",
        "ar": "بالطبع! غرف القياس في الخلف على اليسار."
      },
      {
        "speaker": "B",
        "en": "It fits well, though the sleeves feel a tiny bit tight. Do you have it in XL?",
        "ar": "مقاسه جيد، لكن الأكمام ضيقة قليلاً. هل لديكم مقاس XL؟"
      },
      {
        "speaker": "A",
        "en": "Let me check in the back for you... Yes! Here is the XL.",
        "ar": "دعني أتحقق لك في المخزن... نعم! تفضل هذا هو الـ XL."
      },
      {
        "speaker": "B",
        "en": "Oh, this one feels much better! Is it on sale by any chance?",
        "ar": "أوه، هذا مريح أكثر بكثير! هل عليه تخفيض بالصدفة؟"
      },
      {
        "speaker": "A",
        "en": "Lucky you — it's 20% off today! So it comes to $48.",
        "ar": "محظوظ — عليه خصم 20% اليوم! إذن سعره يصبح 48 دولاراً."
      },
      {
        "speaker": "B",
        "en": "Awesome, I'll take it!",
        "ar": "رائع، سآخذه!"
      }
    ]
  },
  {
    "id": "airport",
    "icon": "✈️",
    "titleAr": "في المطار والسفر",
    "titleEn": "At the Airport",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "تسجيل الوصول، الحقائب، بطاقة الصعود، وبوابة الطائرة.",
    "color": "#0284c7",
    "words": [
      {
        "en": "Boarding pass",
        "ipa": "بوردينج باس",
        "ar": "بطاقة الصعود للطائرة",
        "example": "Please have your boarding pass ready.",
        "exampleAr": "من فضلك جهّز بطاقة الصعود للطائرة."
      },
      {
        "en": "Luggage / Baggage",
        "ipa": "لاجيدج / باجيدج",
        "ar": "الأمتعة / الحقائب",
        "example": "How many bags are you checking in?",
        "exampleAr": "كم عدد الحقائب التي ستشحنها؟"
      },
      {
        "en": "Carry-on",
        "ipa": "كاري أون",
        "ar": "حقيبة اليد (داخل الطائرة)",
        "example": "I only have one carry-on bag.",
        "exampleAr": "لدي حقيبة يد واحدة فقط."
      },
      {
        "en": "Window seat",
        "ipa": "ويندو سيت",
        "ar": "مقعد بجانب النافذة",
        "example": "Could I have a window seat, please?",
        "exampleAr": "هل يمكنني الحصول على مقعد بجانب النافذة، من فضلك؟"
      },
      {
        "en": "Aisle seat",
        "ipa": "آيل سيت",
        "ar": "مقعد بجانب الممر",
        "example": "I prefer an aisle seat on long flights.",
        "exampleAr": "أفضل مقعداً بجانب الممر في الرحلات الطويلة."
      },
      {
        "en": "Gate",
        "ipa": "جيت",
        "ar": "بوابة الصعود",
        "example": "Which gate does my flight leave from?",
        "exampleAr": "من أي بوابة تغادر رحلتي؟"
      },
      {
        "en": "Delayed",
        "ipa": "ديليد",
        "ar": "متأخرة (الرحلة)",
        "example": "Our flight is delayed by 30 minutes.",
        "exampleAr": "رحلتنا متأخرة لمدة 30 دقيقة."
      },
      {
        "en": "Passport",
        "ipa": "باسبورت",
        "ar": "جواز السفر",
        "example": "May I see your passport, please?",
        "exampleAr": "هل يمكنني رؤية جواز سفرك، من فضلك؟"
      }
    ],
    "sentences": [
      {
        "en": "I'd like to check in for my flight to London.",
        "ar": "أود تسجيل الوصول لرحلتي إلى لندن.",
        "tag": "تسجيل الوصول"
      },
      {
        "en": "Would you prefer a window or an aisle seat?",
        "ar": "هل تفضل مقعداً بجانب النافذة أم الممر؟",
        "tag": "المقعد"
      },
      {
        "en": "What time does boarding start?",
        "ar": "متى يبدأ الصعود إلى الطائرة؟",
        "tag": "البوابة"
      },
      {
        "en": "Is my flight on time?",
        "ar": "هل رحلتي في موعدها؟",
        "tag": "استفسار"
      },
      {
        "en": "Place your bag on the scale, please.",
        "ar": "ضع حقيبتك على الميزان، من فضلك.",
        "tag": "الحقائب"
      },
      {
        "en": "Where is baggage claim?",
        "ar": "أين مكان استلام الحقائب؟",
        "tag": "الوصول"
      }
    ],
    "roles": {
      "A": {
        "name": "Check-in Agent",
        "nameAr": "موظف المطار",
        "avatar": "👩‍✈️",
        "color": "#0284c7"
      },
      "B": {
        "name": "Traveler",
        "nameAr": "المسافر",
        "avatar": "🧳",
        "color": "#f59e0b"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good afternoon! Where are you flying to today?",
        "ar": "مساء الخير! إلى أين تسافر اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Hi! I'm flying to London. Here is my passport.",
        "ar": "أهلاً! أنا مسافر إلى لندن. تفضل جواز سفري."
      },
      {
        "speaker": "A",
        "en": "Thank you. Are you checking any luggage today?",
        "ar": "شكراً لك. هل لديك أي حقائب لشحنها اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Yes, just this one suitcase and I have a small backpack as a carry-on.",
        "ar": "نعم، هذه الحقيبة الواحدة فقط ولدي حقيبة ظهر صغيرة لليد."
      },
      {
        "speaker": "A",
        "en": "Please put the suitcase on the scale... Okay, 19 kilos — that's under the limit.",
        "ar": "من فضلك ضع الحقيبة على الميزان... حسناً، 19 كيلو — هذا أقل من الحد الأقصى."
      },
      {
        "speaker": "B",
        "en": "Great! Is it possible to get a window seat?",
        "ar": "رائع! هل من الممكن الحصول على مقعد بجانب النافذة؟"
      },
      {
        "speaker": "A",
        "en": "Let me check... Yes, seat 14A is available. I've assigned it to you.",
        "ar": "دعني أتحقق... نعم، المقعد 14A متاح. لقد حجزته لك."
      },
      {
        "speaker": "B",
        "en": "Thank you so much! Which gate is it, and what time does boarding start?",
        "ar": "شكراً جزيلاً لك! أي بوابة هي، ومتى يبدأ الصعود؟"
      },
      {
        "speaker": "A",
        "en": "Here is your boarding pass. You're departing from Gate B12, and boarding starts at 4:15.",
        "ar": "هذه بطاقة الصعود الخاصة بك. ستغادر من البوابة B12، ويبدأ الصعود الساعة 4:15."
      },
      {
        "speaker": "B",
        "en": "Got it. Thanks for your help!",
        "ar": "فهمت. شكراً لمساعدتك!"
      },
      {
        "speaker": "A",
        "en": "My pleasure! Have a safe and pleasant flight.",
        "ar": "على الرحب والسعة! أتمنى لك رحلة آمنة وممتعة."
      }
    ]
  },
  {
    "id": "hotel",
    "icon": "🏨",
    "titleAr": "في الفندق",
    "titleEn": "Hotel Check-in",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "تسجيل الدخول، استلام المفتاح، السؤال عن الإفطار والخدمات.",
    "color": "#0d9488",
    "words": [
      {
        "en": "Front desk",
        "ipa": "فرونت ديسك",
        "ar": "مكتب الاستقبال",
        "example": "Call the front desk if you need anything.",
        "exampleAr": "اتصل بمكتب الاستقبال إذا احتجت أي شيء."
      },
      {
        "en": "Check-in / Check-out",
        "ipa": "تشيك إن / تشيك أوت",
        "ar": "تسجيل الدخول / الخروج",
        "example": "What time is check-out tomorrow?",
        "exampleAr": "في أي ساعة تسجيل الخروج غداً؟"
      },
      {
        "en": "Key card",
        "ipa": "كي كارد",
        "ar": "بطاقة مفتاح الغرفة",
        "example": "Here are your two key cards.",
        "exampleAr": "تفضل بطاقتي مفتاح الغرفة."
      },
      {
        "en": "Included",
        "ipa": "إنكلوديد",
        "ar": "مشمول (في السعر)",
        "example": "Is breakfast included?",
        "exampleAr": "هل الإفطار مشمول في السعر؟"
      },
      {
        "en": "Elevator / Lift",
        "ipa": "إليفيتر / ليفت",
        "ar": "المصعد (الأسانسير)",
        "example": "The elevators are down the hall.",
        "exampleAr": "المصاعد موجودة في نهاية الممر."
      },
      {
        "en": "Room service",
        "ipa": "روم سيرفس",
        "ar": "خدمة الغرف",
        "example": "Does the hotel offer 24-hour room service?",
        "exampleAr": "هل يقدم الفندق خدمة غرف على مدار 24 ساعة؟"
      },
      {
        "en": "Upgrade",
        "ipa": "أبجريد",
        "ar": "ترقية الغرفة",
        "example": "We gave you a free room upgrade.",
        "exampleAr": "لقد منحناك ترقية مجانية للغرفة."
      },
      {
        "en": "Towels",
        "ipa": "تاولز",
        "ar": "مناشف / فوط",
        "example": "Could we get some extra towels?",
        "exampleAr": "هل يمكننا الحصول على بعض المناشف الإضافية؟"
      }
    ],
    "sentences": [
      {
        "en": "I have a reservation under the name Karim.",
        "ar": "لدي حجز باسم كريم.",
        "tag": "تسجيل الدخول"
      },
      {
        "en": "Is breakfast included in the price?",
        "ar": "هل الإفطار مشمول في السعر؟",
        "tag": "الخدمات"
      },
      {
        "en": "What is the Wi-Fi password?",
        "ar": "ما هي كلمة مرور الواي فاي؟",
        "tag": "الخدمات"
      },
      {
        "en": "What time is check-out?",
        "ar": "في أي ساعة تسجيل الخروج؟",
        "tag": "المغادرة"
      },
      {
        "en": "Could I request a late check-out?",
        "ar": "هل يمكنني طلب تسجيل خروج متأخر؟",
        "tag": "المغادرة"
      },
      {
        "en": "The air conditioning in my room isn't working.",
        "ar": "التكييف في غرفتي لا يعمل.",
        "tag": "مشكلة"
      }
    ],
    "roles": {
      "A": {
        "name": "Receptionist",
        "nameAr": "موظف الاستقبال",
        "avatar": "🛎️",
        "color": "#0d9488"
      },
      "B": {
        "name": "Guest",
        "nameAr": "النزيل",
        "avatar": "🎒",
        "color": "#6366f1"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good evening, welcome to Grand Plaza Hotel. How may I help you?",
        "ar": "مساء الخير، أهلاً بك في فندق جراند بلازا. كيف يمكنني مساعدتك؟"
      },
      {
        "speaker": "B",
        "en": "Hi! I'd like to check in. I have a reservation under the name Karim.",
        "ar": "أهلاً! أود تسجيل الدخول. لدي حجز باسم كريم."
      },
      {
        "speaker": "A",
        "en": "Let me pull that up... Yes, a deluxe room for three nights. May I see your ID?",
        "ar": "دعني أبحث عنه... نعم، غرفة ديلوكس لثلاث ليالٍ. هل يمكنني رؤية هويتك؟"
      },
      {
        "speaker": "B",
        "en": "Sure, here you go. Is breakfast included with my stay?",
        "ar": "بالتأكيد، تفضل. هل الإفطار مشمول في إقامتي؟"
      },
      {
        "speaker": "A",
        "en": "Yes! Breakfast is served from 7:00 to 10:30 AM on the second floor.",
        "ar": "نعم! يُقدم الإفطار من 7:00 إلى 10:30 صباحاً في الطابق الثاني."
      },
      {
        "speaker": "B",
        "en": "Perfect. And what's the Wi-Fi password?",
        "ar": "ممتاز. وما هي كلمة مرور الواي فاي؟"
      },
      {
        "speaker": "A",
        "en": "It's printed right inside your key card folder. You're in Room 508 on the fifth floor.",
        "ar": "إنها مطبوعة داخل حافظة بطاقة المفتاح. غرفتك رقم 508 في الطابق الخامس."
      },
      {
        "speaker": "B",
        "en": "Great! One last question — what time is check-out?",
        "ar": "رائع! سؤال أخير — متى موعد تسجيل الخروج؟"
      },
      {
        "speaker": "A",
        "en": "Check-out is at noon, 12:00 PM. Just let us know if you need anything else!",
        "ar": "تسجيل الخروج الساعة 12 ظهراً. فقط أخبرنا إذا احتجت أي شيء آخر!"
      },
      {
        "speaker": "B",
        "en": "Will do. Thank you very much!",
        "ar": "سأفعل. شكراً جزيلاً لك!"
      }
    ]
  },
  {
    "id": "directions",
    "icon": "🗺️",
    "titleAr": "السؤال عن الاتجاهات",
    "titleEn": "Asking for Directions",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "السؤال عن الأماكن، المحطات، وفهم وصف الطريق بسهولة.",
    "color": "#ea580c",
    "words": [
      {
        "en": "Go straight",
        "ipa": "جو ستريت",
        "ar": "امشِ للأمام مباشرة",
        "example": "Go straight for two blocks.",
        "exampleAr": "امشِ للأمام مباشرة لمربعين سكنيين."
      },
      {
        "en": "Turn left / right",
        "ipa": "تيرن ليفت / رايت",
        "ar": "انعطف يساراً / يميناً",
        "example": "Turn right at the traffic light.",
        "exampleAr": "انعطف يميناً عند إشارة المرور."
      },
      {
        "en": "Block",
        "ipa": "بلوك",
        "ar": "مربع سكني / شارع",
        "example": "It's just three blocks away.",
        "exampleAr": "إنه على بُعد ثلاثة شوارع فقط."
      },
      {
        "en": "Intersection",
        "ipa": "إنترسيكشن",
        "ar": "تقاطع طرق",
        "example": "Cross the street at the next intersection.",
        "exampleAr": "اعبر الشارع عند التقاطع القادم."
      },
      {
        "en": "Across from",
        "ipa": "أكروس فروم",
        "ar": "مقابل / أمام",
        "example": "The pharmacy is across from the bank.",
        "exampleAr": "الصيدلية مقابل البنك تماماً."
      },
      {
        "en": "Subway station",
        "ipa": "ساب واي ستيشن",
        "ar": "محطة المترو",
        "example": "Where is the nearest subway station?",
        "exampleAr": "أين أقرب محطة مترو؟"
      },
      {
        "en": "Walking distance",
        "ipa": "ووكينج ديستانس",
        "ar": "مسافة مشي قريبة",
        "example": "Is the museum within walking distance?",
        "exampleAr": "هل المتحف على مسافة قريبة سيراً على الأقدام؟"
      },
      {
        "en": "Landmark",
        "ipa": "لاند مارك",
        "ar": "معلَم بارز",
        "example": "Look for the big clock tower on your left.",
        "exampleAr": "ابحث عن برج الساعة الكبير على يسارك."
      }
    ],
    "sentences": [
      {
        "en": "Excuse me, how do I get to the train station?",
        "ar": "لو سمحت، كيف أصل إلى محطة القطار؟",
        "tag": "السؤال"
      },
      {
        "en": "Is it far from here?",
        "ar": "هل هو بعيد عن هنا؟",
        "tag": "المسافة"
      },
      {
        "en": "Go straight ahead and take the second left.",
        "ar": "امشِ للأمام مباشرة ثم خذ ثاني لفة يساراً.",
        "tag": "الوصف"
      },
      {
        "en": "It's right next to the post office.",
        "ar": "إنه بجانب مكتب البريد تماماً.",
        "tag": "الموقع"
      },
      {
        "en": "You can't miss it!",
        "ar": "لن تخطئه (واضح جداً)!",
        "tag": "تعبير شائع"
      },
      {
        "en": "Thanks a lot, I really appreciate it.",
        "ar": "شكراً جزيلاً، أقدر لك ذلك حقاً.",
        "tag": "شكر"
      }
    ],
    "roles": {
      "A": {
        "name": "Visitor",
        "nameAr": "الزائر",
        "avatar": "🧭",
        "color": "#ea580c"
      },
      "B": {
        "name": "Local",
        "nameAr": "أحد السكان",
        "avatar": "🚶",
        "color": "#16a34a"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Excuse me! Sorry to bother you, do you have a second?",
        "ar": "لو سمحت! آسف على إزعاجك، هل لديك ثانية؟"
      },
      {
        "speaker": "B",
        "en": "Sure! How can I help?",
        "ar": "بالتأكيد! كيف أستطيع مساعدتك؟"
      },
      {
        "speaker": "A",
        "en": "I'm trying to find the Central Metro Station. Am I going the right way?",
        "ar": "أحاول إيجاد محطة المترو المركزية. هل أنا أسير في الاتجاه الصحيح؟"
      },
      {
        "speaker": "B",
        "en": "Yes, you're very close! Just keep walking straight down this street for two blocks.",
        "ar": "نعم، أنت قريب جداً! فقط استمر بالمشي للأمام في هذا الشارع لمربعين سكنيين."
      },
      {
        "speaker": "A",
        "en": "Okay, two blocks straight. And then?",
        "ar": "حسناً، مربعين للأمام. وبعد ذلك؟"
      },
      {
        "speaker": "B",
        "en": "When you see the big bookstore on the corner, turn left.",
        "ar": "عندما ترى المكتبة الكبيرة على الزاوية، انعطف يساراً."
      },
      {
        "speaker": "A",
        "en": "Turn left at the bookstore. Is it far from there?",
        "ar": "ألف يساراً عند المكتبة. هل هي بعيدة من هناك؟"
      },
      {
        "speaker": "B",
        "en": "Not at all! Walk about a minute and you'll see the big blue 'M' sign right across from the park.",
        "ar": "أبداً! امشِ حوالي دقيقة وسترى علامة 'M' الزرقاء الكبيرة مقابل الحديقة تماماً."
      },
      {
        "speaker": "A",
        "en": "That sounds super easy. Thank you so much for your help!",
        "ar": "هذا يبدو سهلاً جداً. شكراً جزيلاً لمساعدتك!"
      },
      {
        "speaker": "B",
        "en": "No problem at all! Have a great day.",
        "ar": "لا مشكلة أبداً! أتمنى لك يوماً سعيداً."
      }
    ]
  },
  {
    "id": "doctor",
    "icon": "🩺",
    "titleAr": "عند الطبيب والصيدلية",
    "titleEn": "At the Doctor's Clinic",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "وصف الأعراض الصحية، فهم نصائح الطبيب، والروشتة الطبية.",
    "color": "#dc2626",
    "words": [
      {
        "en": "Symptoms",
        "ipa": "سيمبتومز",
        "ar": "أعراض",
        "example": "What are your symptoms?",
        "exampleAr": "ما هي الأعراض التي تشعر بها؟"
      },
      {
        "en": "Fever",
        "ipa": "فيفر",
        "ar": "حمى / سخونة",
        "example": "I've had a mild fever since yesterday.",
        "exampleAr": "لدي سخونة خفيفة منذ الأمس."
      },
      {
        "en": "Sore throat",
        "ipa": "سور ثروت",
        "ar": "التهاب الحلق",
        "example": "I woke up with a sore throat.",
        "exampleAr": "استيقظت وأنا أعاني من التهاب في الحلق."
      },
      {
        "en": "Headache",
        "ipa": "هيديك",
        "ar": "صداع",
        "example": "I have a terrible headache.",
        "exampleAr": "لدي صداع شديد."
      },
      {
        "en": "Prescription",
        "ipa": "بريسكريبشن",
        "ar": "روشتة / وصفة طبية",
        "example": "I'll write you a prescription for antibiotics.",
        "exampleAr": "سأكتب لك روشتة لمضادات حيوية."
      },
      {
        "en": "Dosage",
        "ipa": "دوسيدج",
        "ar": "الجرعة",
        "example": "Take one pill twice a day after meals.",
        "exampleAr": "خذ قرصاً واحداً مرتين يومياً بعد الأكل."
      },
      {
        "en": "Rest",
        "ipa": "ريست",
        "ar": "راحة",
        "example": "You need to get plenty of rest.",
        "exampleAr": "تحتاج إلى الحصول على قسط كافٍ من الراحة."
      },
      {
        "en": "Appointment",
        "ipa": "أبوينتمنت",
        "ar": "موعد (كشف)",
        "example": "I have an appointment at 10 AM.",
        "exampleAr": "لدي موعد الساعة 10 صباحاً."
      }
    ],
    "sentences": [
      {
        "en": "I haven't been feeling well for two days.",
        "ar": "لم أكن أشعر أنني بخير منذ يومين.",
        "tag": "الأعراض"
      },
      {
        "en": "I have a cough and a runny nose.",
        "ar": "لدي سعال وسيلان في الأنف.",
        "tag": "الأعراض"
      },
      {
        "en": "How often should I take this medicine?",
        "ar": "كم مرة يجب أن آخذ هذا الدواء؟",
        "tag": "العلاج"
      },
      {
        "en": "Should I take it before or after eating?",
        "ar": "هل آخذه قبل الأكل أم بعده؟",
        "tag": "العلاج"
      },
      {
        "en": "Drink plenty of warm fluids and rest.",
        "ar": "اشرب الكثير من السوائل الدافئة وارتَح.",
        "tag": "نصيحة"
      },
      {
        "en": "Come back if the symptoms don't improve.",
        "ar": "عُد إليّ إذا لم تتحسن الأعراض.",
        "tag": "متابعة"
      }
    ],
    "roles": {
      "A": {
        "name": "Doctor",
        "nameAr": "الطبيب",
        "avatar": "👨‍⚕️",
        "color": "#dc2626"
      },
      "B": {
        "name": "Patient",
        "nameAr": "المريض",
        "avatar": "🤒",
        "color": "#2563eb"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hello! Come on in. What brings you here today?",
        "ar": "أهلاً! تفضل بالدخول. ما الذي أتى بك اليوم (ممَّ تشكو)؟"
      },
      {
        "speaker": "B",
        "en": "Hi Doctor. I've been feeling really tired, and I have a bad sore throat.",
        "ar": "أهلاً دكتور. أشعر بتعب شديد، ولدي التهاب قوي في الحلق."
      },
      {
        "speaker": "A",
        "en": "I'm sorry to hear that. How long have you had these symptoms?",
        "ar": "يؤسفني سماع ذلك. منذ متى وأنت تعاني من هذه الأعراض؟"
      },
      {
        "speaker": "B",
        "en": "It started about three days ago. I also had a slight fever last night.",
        "ar": "بدأ الأمر منذ حوالي ثلاثة أيام. وكان لدي سخونة خفيفة الليلة الماضية أيضاً."
      },
      {
        "speaker": "A",
        "en": "Let me check your temperature and look at your throat... Say 'Ahh'.",
        "ar": "دعني أقيس حرارتك وأفحص حلقك... قل 'آه'."
      },
      {
        "speaker": "B",
        "en": "Ahh... Is it anything serious?",
        "ar": "آه... هل هو شيء خطير؟"
      },
      {
        "speaker": "A",
        "en": "No, it looks like a common viral infection. Nothing to worry about.",
        "ar": "لا، يبدو أنه مجرد عدوى فيروسية شائعة. لا داعي للقلق."
      },
      {
        "speaker": "B",
        "en": "That's a relief! Do I need any medication?",
        "ar": "هذا مريح! هل أحتاج إلى أي دواء؟"
      },
      {
        "speaker": "A",
        "en": "I'll prescribe some throat lozenges and pain relievers. Take one tablet every eight hours after food.",
        "ar": "سأصف لك أقراص استحلاب للحلق ومسكن للألم. خذ قرصاً واحداً كل ثماني ساعات بعد الأكل."
      },
      {
        "speaker": "B",
        "en": "Got it. Thank you so much, Doctor!",
        "ar": "فهمت. شكراً جزيلاً لك يا دكتور!"
      },
      {
        "speaker": "A",
        "en": "Get plenty of rest and drink lots of water. You'll feel much better in a few days.",
        "ar": "احصل على قسط كافٍ من الراحة واشرب الكثير من الماء. ستشعر بتحسن كبير خلال أيام قليلة."
      }
    ]
  },
  {
    "id": "interview",
    "icon": "💼",
    "titleAr": "مقابلة عمل",
    "titleEn": "Job Interview",
    "level": "متقدم",
    "levelEn": "Upper-Intermediate",
    "descriptionAr": "تقديم نفسك باحترافية، الحديث عن خبراتك، ونقاط قوتك.",
    "color": "#1d4ed8",
    "words": [
      {
        "en": "Background",
        "ipa": "باك جراوند",
        "ar": "الخلفية المهنية/العلمية",
        "example": "Tell me about your professional background.",
        "exampleAr": "أخبرني عن خلفيتك المهنية."
      },
      {
        "en": "Strengths",
        "ipa": "سترينجثس",
        "ar": "نقاط القوة",
        "example": "What are your biggest strengths?",
        "exampleAr": "ما هي أكبر نقاط قوتك؟"
      },
      {
        "en": "Experience",
        "ipa": "إكسبيرينس",
        "ar": "خبرة",
        "example": "I have three years of experience in design.",
        "exampleAr": "لدي ثلاث سنوات من الخبرة في التصميم."
      },
      {
        "en": "Deadline",
        "ipa": "ديدلاين",
        "ar": "الموعد النهائي",
        "example": "I work well under tight deadlines.",
        "exampleAr": "أعمل بشكل جيد تحت ضغط المواعيد النهائية الضيقة."
      },
      {
        "en": "Team player",
        "ipa": "تيم بلاير",
        "ar": "شخص متعاون في الفريق",
        "example": "I'm a strong team player.",
        "exampleAr": "أنا شخص متعاون جداً في العمل الجماعي."
      },
      {
        "en": "Challenge",
        "ipa": "تشالنج",
        "ar": "تحدٍّ",
        "example": "Tell me about a challenge you overcame.",
        "exampleAr": "أخبرني عن تحدٍّ تغلبت عليه."
      },
      {
        "en": "Remote work",
        "ipa": "ريموت وورك",
        "ar": "العمل عن بُعد",
        "example": "Is this position hybrid or fully remote?",
        "exampleAr": "هل هذه الوظيفة هجينة أم عن بُعد بالكامل؟"
      },
      {
        "en": "Follow up",
        "ipa": "فولو أب",
        "ar": "المتابعة",
        "example": "We will follow up with you by Friday.",
        "exampleAr": "سنتابع معك بحلول يوم الجمعة."
      }
    ],
    "sentences": [
      {
        "en": "Thank you for having me today.",
        "ar": "شكراً لاستضافتي اليوم.",
        "tag": "البداية"
      },
      {
        "en": "I have over four years of experience in this field.",
        "ar": "لدي أكثر من أربع سنوات من الخبرة في هذا المجال.",
        "tag": "الخبرة"
      },
      {
        "en": "I'm passionate about solving real user problems.",
        "ar": "أنا شغوف بحل مشاكل المستخدمين الحقيقية.",
        "tag": "الدافع"
      },
      {
        "en": "I enjoy collaborating with cross-functional teams.",
        "ar": "أستمتع بالتعاون مع الفرق متعددة التخصصات.",
        "tag": "العمل الجماعي"
      },
      {
        "en": "What does a typical day in this role look like?",
        "ar": "كيف يبدو اليوم العادي في هذه الوظيفة؟",
        "tag": "سؤال للمُحاوِر"
      },
      {
        "en": "I'm excited about the opportunity to grow with your team.",
        "ar": "أنا متحمس لفرصة النمو والتطور مع فريقكم.",
        "tag": "الختام"
      }
    ],
    "roles": {
      "A": {
        "name": "Interviewer",
        "nameAr": "مسؤول التوظيف",
        "avatar": "👩‍💼",
        "color": "#1d4ed8"
      },
      "B": {
        "name": "Candidate",
        "nameAr": "المتقدم للوظيفة",
        "avatar": "🧑‍🎓",
        "color": "#059669"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good morning! Thanks for coming in today. How are you doing?",
        "ar": "صباح الخير! شكراً لحضورك اليوم. كيف حالك؟"
      },
      {
        "speaker": "B",
        "en": "Good morning! I'm doing great, thank you for having me.",
        "ar": "صباح الخير! أنا بخير جداً، شكراً لاستضافتي."
      },
      {
        "speaker": "A",
        "en": "Let's jump right in. Could you tell me a little bit about yourself?",
        "ar": "لنبدأ مباشرة. هل يمكنك أن تخبرني قليلاً عن نفسك؟"
      },
      {
        "speaker": "B",
        "en": "Sure! I'm a web developer with three years of experience building fast, user-friendly apps.",
        "ar": "بالتأكيد! أنا مطور ويب لدي ثلاث سنوات من الخبرة في بناء تطبيقات سريعة وسهلة الاستخدام."
      },
      {
        "speaker": "A",
        "en": "Nice! Why are you interested in joining our company?",
        "ar": "جميل! لماذا أنت مهتم بالانضمام إلى شركتنا؟"
      },
      {
        "speaker": "B",
        "en": "I've been following your products for a while, and I really admire your focus on clean design and quality.",
        "ar": "أتابع منتجاتكم منذ فترة، وأُعجب حقاً بتركيزكم على التصميم النظيف والجودة."
      },
      {
        "speaker": "A",
        "en": "What would you say is your biggest strength?",
        "ar": "ما الذي تعتبره أكبر نقطة قوة لديك؟"
      },
      {
        "speaker": "B",
        "en": "I'm a quick learner and a calm problem-solver, especially when we're close to a deadline.",
        "ar": "أنا سريع التعلم وهادئ في حل المشكلات، خاصة عندما نقترب من الموعد النهائي."
      },
      {
        "speaker": "A",
        "en": "That's great to hear. Do you have any questions for me?",
        "ar": "من الرائع سماع ذلك. هل لديك أي أسئلة لي؟"
      },
      {
        "speaker": "B",
        "en": "Yes! What does the team culture look like, and what are the next steps?",
        "ar": "نعم! كيف تبدو ثقافة الفريق، وما هي الخطوات القادمة؟"
      },
      {
        "speaker": "A",
        "en": "We're very collaborative and supportive. We'll reach out with an update by early next week!",
        "ar": "نحن متعاونون وداعمون جداً. سنتواصل معك بتحديث في بداية الأسبوع القادم!"
      }
    ]
  },
  {
    "id": "workplace",
    "icon": "💻",
    "titleAr": "في العمل والاجتماعات",
    "titleEn": "At Work & Meetings",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "تحديث الفريق، طلب المساعدة، وتنسيق المهام اليومية في المكتب أو أونلاين.",
    "color": "#4f46e5",
    "words": [
      {
        "en": "Catch up",
        "ipa": "كاتش أب",
        "ar": "يتابع المستجدات",
        "example": "Let's catch up after lunch.",
        "exampleAr": "دعنا نتابع المستجدات بعد الغداء."
      },
      {
        "en": "On track",
        "ipa": "أون تراك",
        "ar": "يسير حسب الخطة",
        "example": "Everything is on track for Friday's launch.",
        "exampleAr": "كل شيء يسير حسب الخطة لإطلاق يوم الجمعة."
      },
      {
        "en": "Feedback",
        "ipa": "فيدباك",
        "ar": "ملاحظات / تقييم",
        "example": "Could you give me some feedback on this draft?",
        "exampleAr": "هل يمكنك إعطائي ملاحظاتك على هذه المسودة؟"
      },
      {
        "en": "Reschedule",
        "ipa": "ريسكيدجوال",
        "ar": "إعادة جدولة (تأجيل)",
        "example": "Can we reschedule our meeting to 3 PM?",
        "exampleAr": "هل يمكننا تأجيل اجتماعنا إلى الساعة 3 عصراً؟"
      },
      {
        "en": "Take a look",
        "ipa": "تيك أ لوك",
        "ar": "يلقي نظرة",
        "example": "Can you take a quick look at my slides?",
        "exampleAr": "هل يمكنك إلقاء نظرة سريعة على شرائح العرض؟"
      },
      {
        "en": "Wrap up",
        "ipa": "راب أب",
        "ar": "يُنهي / يختتم",
        "example": "Let's wrap up the meeting in five minutes.",
        "exampleAr": "دعنا نختتم الاجتماع خلال خمس دقائق."
      },
      {
        "en": "Priority",
        "ipa": "برايوريتي",
        "ar": "أولوية",
        "example": "Fixing this bug is our top priority.",
        "exampleAr": "إصلاح هذا الخطأ هو أولويتنا القصوى."
      },
      {
        "en": "Available",
        "ipa": "أفيلابل",
        "ar": "متاح",
        "example": "Are you available for a quick call?",
        "exampleAr": "هل أنت متاح لمكالمة سريعة؟"
      }
    ],
    "sentences": [
      {
        "en": "Do you have a minute to chat?",
        "ar": "هل لديك دقيقة للدردشة؟",
        "tag": "طلب وقت"
      },
      {
        "en": "I'm almost done with the report.",
        "ar": "أوشكت على الانتهاء من التقرير.",
        "tag": "تحديث"
      },
      {
        "en": "Could you send me the link when you get a chance?",
        "ar": "هل يمكنك إرسال الرابط لي عندما تتاح لك الفرصة؟",
        "tag": "طلب"
      },
      {
        "en": "Let's touch base tomorrow morning.",
        "ar": "دعنا نتواصل صباح الغد لمتابعة الأمور.",
        "tag": "متابعة"
      },
      {
        "en": "Sorry, you're on mute!",
        "ar": "آسف، الميكروفون لديك صامت (Mute)!",
        "tag": "اجتماع أونلاين"
      },
      {
        "en": "Thanks for helping me out with this!",
        "ar": "شكراً لمساعدتي في هذا الأمر!",
        "tag": "شكر"
      }
    ],
    "roles": {
      "A": {
        "name": "Manager",
        "nameAr": "المدير / قائد الفريق",
        "avatar": "🧑‍💼",
        "color": "#4f46e5"
      },
      "B": {
        "name": "Colleague",
        "nameAr": "الزميل",
        "avatar": "👩‍💻",
        "color": "#ec4899"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hey! Do you have a quick minute to talk about the client presentation?",
        "ar": "أهلاً! هل لديك دقيقة سريعة للحديث عن عرض العميل؟"
      },
      {
        "speaker": "B",
        "en": "Sure thing! I just finished updating the last few slides.",
        "ar": "بالتأكيد! لقد انتهيت للتو من تحديث آخر بضع شرائح."
      },
      {
        "speaker": "A",
        "en": "Awesome. Are we still on track for tomorrow's meeting?",
        "ar": "رائع. هل ما زلنا نسير حسب الخطة لاجتماع الغد؟"
      },
      {
        "speaker": "B",
        "en": "Yes, definitely. I'd love your feedback on the pricing section before I finalize it.",
        "ar": "نعم، بكل تأكيد. أود سماع ملاحظاتك على قسم الأسعار قبل اعتماده نهائياً."
      },
      {
        "speaker": "A",
        "en": "Send me the link and I'll take a look right after my 2 PM call.",
        "ar": "أرسل لي الرابط وسألقي نظرة عليه مباشرة بعد مكالمتي الساعة 2 ظهراً."
      },
      {
        "speaker": "B",
        "en": "Just sent it to you on chat! Also, should we invite Sarah to the meeting?",
        "ar": "أرسلته لك للتو في الشات! أيضاً، هل يجب أن ندعو سارة للاجتماع؟"
      },
      {
        "speaker": "A",
        "en": "Good call! Yes, let's add her so she's in the loop.",
        "ar": "فكرة جيدة! نعم، دعنا نضفها حتى تكون على اطلاع."
      },
      {
        "speaker": "B",
        "en": "Will do. Let me know if anything needs tweaking.",
        "ar": "سأفعل. أخبرني إذا كان هناك أي شيء يحتاج لتعديل."
      },
      {
        "speaker": "A",
        "en": "Will do. Thanks for staying on top of this!",
        "ar": "سأفعل. شكراً لمتابعتك الممتازة لهذا الأمر!"
      }
    ]
  },
  {
    "id": "phone",
    "icon": "📞",
    "titleAr": "مكالمة هاتفية وحجز موعد",
    "titleEn": "Making a Phone Call",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "حجز موعد بالتليفون، التأكد من التوقيت، وتغيير الميعاد بأدب.",
    "color": "#0891b2",
    "words": [
      {
        "en": "Hold on",
        "ipa": "هولد أون",
        "ar": "انتظر لحظة",
        "example": "Hold on a second, let me check the calendar.",
        "exampleAr": "انتظر لحظة، دعني أتحقق من جدول المواعيد."
      },
      {
        "en": "Schedule",
        "ipa": "سكيدجوال",
        "ar": "جدول المواعيد",
        "example": "Let's look at next week's schedule.",
        "exampleAr": "دعنا نلقي نظرة على جدول الأسبوع القادم."
      },
      {
        "en": "Confirm",
        "ipa": "كونفيرم",
        "ar": "يؤكد",
        "example": "I'm calling to confirm my appointment.",
        "exampleAr": "أتصل لتأكيد موعدي."
      },
      {
        "en": "Cancel",
        "ipa": "كانسل",
        "ar": "يلغي",
        "example": "I need to cancel my booking for Friday.",
        "exampleAr": "أحتاج إلى إلغاء حجزي ليوم الجمعة."
      },
      {
        "en": "Opening / Slot",
        "ipa": "أوبنينج / سلوت",
        "ar": "موعد متاح / فترة فارغة",
        "example": "Do you have any openings this afternoon?",
        "exampleAr": "هل لديكم أي مواعيد متاحة بعد ظهر اليوم؟"
      },
      {
        "en": "Spell",
        "ipa": "سبيل",
        "ar": "يتهجى (الحروف)",
        "example": "Could you spell your last name, please?",
        "exampleAr": "هل يمكنك تهجئة اسم عائلتك، من فضلك؟"
      },
      {
        "en": "Connection",
        "ipa": "كونيكشن",
        "ar": "الاتصال / الشبكة",
        "example": "Sorry, the connection is breaking up.",
        "exampleAr": "آسف، الصوت يقطع بسبب الشبكة."
      },
      {
        "en": "Call back",
        "ipa": "كول باك",
        "ar": "يعاود الاتصال",
        "example": "I'll call you back in ten minutes.",
        "exampleAr": "سأعاود الاتصال بك خلال عشر دقائق."
      }
    ],
    "sentences": [
      {
        "en": "Hi, I'd like to book an appointment, please.",
        "ar": "مرحباً، أود حجز موعد، من فضلك.",
        "tag": "حجز"
      },
      {
        "en": "Do you have anything available on Thursday?",
        "ar": "هل لديكم أي موعد متاح يوم الخميس؟",
        "tag": "الموعد"
      },
      {
        "en": "Does 3:30 PM work for you?",
        "ar": "هل الساعة 3:30 عصراً تناسبك؟",
        "tag": "التأكيد"
      },
      {
        "en": "Could you repeat that, please?",
        "ar": "هل يمكنك إعادة ذلك، من فضلك؟",
        "tag": "استيضاح"
      },
      {
        "en": "I'm sorry, I need to reschedule my appointment.",
        "ar": "أنا آسف، أحتاج لتغيير ميعاد موعدي.",
        "tag": "تغيير"
      },
      {
        "en": "See you then, goodbye!",
        "ar": "أراك حينها، إلى اللقاء!",
        "tag": "ختام"
      }
    ],
    "roles": {
      "A": {
        "name": "Clinic Desk",
        "nameAr": "استقبال العيادة",
        "avatar": "🎧",
        "color": "#0891b2"
      },
      "B": {
        "name": "Caller",
        "nameAr": "المتصل",
        "avatar": "📱",
        "color": "#f97316"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hello, Bright Smile Dental Clinic. This is Maya speaking. How can I help?",
        "ar": "أهلاً، عيادة برايت سمايل للأسنان. معك مايا. كيف أستطيع مساعدتك؟"
      },
      {
        "speaker": "B",
        "en": "Hi Maya! I'd like to schedule a routine check-up, please.",
        "ar": "أهلاً مايا! أود حجز موعد لفحص روتيني، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Of course! Are you a new patient or have you visited us before?",
        "ar": "بالطبع! هل أنت مريض جديد أم زرتنا من قبل؟"
      },
      {
        "speaker": "B",
        "en": "I've been there before. My name is Tarek Hassan.",
        "ar": "زرتكم من قبل. اسمي طارق حسن."
      },
      {
        "speaker": "A",
        "en": "Great, I see your file! Would you prefer a morning or an afternoon slot?",
        "ar": "رائع، أرى ملفك! هل تفضل موعداً صباحياً أم بعد الظهر؟"
      },
      {
        "speaker": "B",
        "en": "Afternoon would be better for me. Do you have anything on Wednesday?",
        "ar": "بعد الظهر سيكون أفضل لي. هل لديكم أي موعد يوم الأربعاء؟"
      },
      {
        "speaker": "A",
        "en": "Let me check... We have an opening at 4:00 PM on Wednesday. Does that work?",
        "ar": "دعني أتحقق... لدينا موعد متاح الساعة 4:00 عصراً يوم الأربعاء. هل هذا يناسبك؟"
      },
      {
        "speaker": "B",
        "en": "4:00 PM on Wednesday is perfect!",
        "ar": "الساعة 4:00 عصراً يوم الأربعاء ممتاز جداً!"
      },
      {
        "speaker": "A",
        "en": "You're all set! We'll send you a text reminder the day before.",
        "ar": "تم الحجز بنجاح! سنرسل لك رسالة تذكير قبلها بيوم."
      },
      {
        "speaker": "B",
        "en": "Awesome, thank you so much. Have a nice day!",
        "ar": "رائع، شكراً جزيلاً لك. أتمنى لك يوماً سعيداً!"
      }
    ]
  },
  {
    "id": "supermarket",
    "icon": "🛒",
    "titleAr": "في السوبر ماركت",
    "titleEn": "At the Supermarket",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "السؤال عن أماكن المنتجات، المنتجات الطازجة، والدفع عند الكاشير.",
    "color": "#16a34a",
    "words": [
      {
        "en": "Aisle",
        "ipa": "آيل",
        "ar": "ممر (في السوبر ماركت)",
        "example": "Pasta is in aisle five.",
        "exampleAr": "المكرونة موجودة في الممر الخامس."
      },
      {
        "en": "Cart / Trolley",
        "ipa": "كارت / ترولي",
        "ar": "عربة التسوق",
        "example": "Let me grab a shopping cart.",
        "exampleAr": "دعني أحضر عربة تسوق."
      },
      {
        "en": "Cashier",
        "ipa": "كاشير",
        "ar": "الكاشير / أمين الصندوق",
        "example": "Go to the cashier to pay.",
        "exampleAr": "اذهب إلى الكاشير للدفع."
      },
      {
        "en": "Fresh",
        "ipa": "فريش",
        "ar": "طازج",
        "example": "Where can I find fresh bread?",
        "exampleAr": "أين يمكنني إيجاد خبز طازج؟"
      },
      {
        "en": "Organic",
        "ipa": "أورجانيك",
        "ar": "عضوي / طبيعي",
        "example": "Do you sell organic eggs?",
        "exampleAr": "هل تبيعون بيضاً عضوياً؟"
      },
      {
        "en": "Bag",
        "ipa": "باج",
        "ar": "كيس / شنطة",
        "example": "Would you like a paper bag?",
        "exampleAr": "هل تريد كيساً ورقياً؟"
      },
      {
        "en": "Out of stock",
        "ipa": "أوت أوف ستوك",
        "ar": "نفدت الكمية",
        "example": "Sorry, that item is out of stock.",
        "exampleAr": "آسف، هذا المنتج نفدت كميته."
      },
      {
        "en": "Loyalty card",
        "ipa": "لويالتي كارد",
        "ar": "بطاقة نقاط/ولاء",
        "example": "Do you have a loyalty card?",
        "exampleAr": "هل لديك بطاقة ولاء (نقاط)؟"
      }
    ],
    "sentences": [
      {
        "en": "Excuse me, which aisle is the olive oil in?",
        "ar": "لو سمحت، في أي ممر يوجد زيت الزيتون؟",
        "tag": "البحث عن منتج"
      },
      {
        "en": "Is this fruit fresh?",
        "ar": "هل هذه الفاكهة طازجة؟",
        "tag": "سؤال"
      },
      {
        "en": "I brought my own reusable bag.",
        "ar": "أحضرت حقيبتي الخاصة القابلة لإعادة الاستخدام.",
        "tag": "الكاشير"
      },
      {
        "en": "Could I get a receipt, please?",
        "ar": "ممكن الفاتورة (الإيصال) من فضلك؟",
        "tag": "الدفع"
      },
      {
        "en": "Do you take contactless payment?",
        "ar": "هل تقبلون الدفع باللمس (البطاقة/الموبايل)؟",
        "tag": "الدفع"
      },
      {
        "en": "That's everything, thank you!",
        "ar": "هذا كل شيء، شكراً لك!",
        "tag": "ختام"
      }
    ],
    "roles": {
      "A": {
        "name": "Cashier",
        "nameAr": "الكاشير",
        "avatar": "🧾",
        "color": "#16a34a"
      },
      "B": {
        "name": "Customer",
        "nameAr": "العميل",
        "avatar": "🛒",
        "color": "#2563eb"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hi there! Did you find everything you were looking for today?",
        "ar": "أهلاً بك! هل وجدت كل ما كنت تبحث عنه اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Almost! I couldn't find the brown sugar. Which aisle is it in?",
        "ar": "تقريباً! لم أجد السكر البني. في أي ممر يوجد؟"
      },
      {
        "speaker": "A",
        "en": "It's in aisle four, right next to the baking flour. Would you like me to call someone to grab it?",
        "ar": "إنه في الممر الرابع، بجانب الدقيق تماماً. هل تريدني أن أنادي أحداً ليحضره لك؟"
      },
      {
        "speaker": "B",
        "en": "That's okay, I'll skip it today. Thanks for asking!",
        "ar": "لا بأس، سأستغني عنه اليوم. شكراً لسؤالك!"
      },
      {
        "speaker": "A",
        "en": "No problem. Do you have a loyalty card with us?",
        "ar": "لا مشكلة. هل لديك بطاقة ولاء معنا؟"
      },
      {
        "speaker": "B",
        "en": "Yes, here it is. Also, I brought my own bag.",
        "ar": "نعم، تفضل. وأيضاً أحضرت حقيبتي الخاصة."
      },
      {
        "speaker": "A",
        "en": "Awesome, thanks for helping the environment! Your total comes to $34.20.",
        "ar": "رائع، شكراً لمساعدتك للبيئة! المجموع 34.20 دولار."
      },
      {
        "speaker": "B",
        "en": "Can I pay with my phone?",
        "ar": "هل يمكنني الدفع بموبايلي؟"
      },
      {
        "speaker": "A",
        "en": "Sure, just tap it on the screen. Here is your receipt. Have a great evening!",
        "ar": "بالتأكيد، فقط مرره على الشاشة. تفضل إيصالك. أتمنى لك مساءً سعيداً!"
      },
      {
        "speaker": "B",
        "en": "Thank you, you too!",
        "ar": "شكراً لك، وأنت أيضاً!"
      }
    ]
  },
  {
    "id": "taxi",
    "icon": "🚕",
    "titleAr": "في التاكسي أو أوبر",
    "titleEn": "Taking a Taxi / Uber",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "تأكيد الوجهة، الحديث عن الزحام، وطلب التوقف في مكان معين.",
    "color": "#eab308",
    "words": [
      {
        "en": "Destination",
        "ipa": "ديستينيشن",
        "ar": "الوجهة / المكان المطلوب",
        "example": "We are almost at your destination.",
        "exampleAr": "أوشكنا على الوصول إلى وجهتك."
      },
      {
        "en": "Traffic",
        "ipa": "ترافيك",
        "ar": "الزحام المروري",
        "example": "Traffic is really heavy today.",
        "exampleAr": "الزحام المروري شديد جداً اليوم."
      },
      {
        "en": "Drop off",
        "ipa": "دروب أوف",
        "ar": "يُنزِل (الراكب)",
        "example": "You can drop me off right here.",
        "exampleAr": "يمكنك إنزالي هنا تماماً."
      },
      {
        "en": "Shortcut",
        "ipa": "شورت كات",
        "ar": "طريق مختصر",
        "example": "Do you know a shortcut to the airport?",
        "exampleAr": "هل تعرف طريقاً مختصراً للمطار؟"
      },
      {
        "en": "Fare",
        "ipa": "فير",
        "ar": "الأجرة",
        "example": "How much is the fare to downtown?",
        "exampleAr": "كم تبلغ الأجرة إلى وسط المدينة؟"
      },
      {
        "en": "Trunk",
        "ipa": "ترانك",
        "ar": "شنطة العربية",
        "example": "Could you open the trunk for my bag?",
        "exampleAr": "هل يمكنك فتح شنطة السيارة لحقيبتي؟"
      },
      {
        "en": "Air conditioning",
        "ipa": "إير كونديشنينج",
        "ar": "التكييف",
        "example": "Could you turn up the air conditioning?",
        "exampleAr": "هل يمكنك رفع التكييف قليلاً؟"
      },
      {
        "en": "Seatbelt",
        "ipa": "سيت بيلت",
        "ar": "حزام الأمان",
        "example": "Please fasten your seatbelt.",
        "exampleAr": "من فضلك اربط حزام الأمان."
      }
    ],
    "sentences": [
      {
        "en": "Are you my driver for Karim?",
        "ar": "هل أنت السائق الخاص بحجز كريم؟",
        "tag": "الركوب"
      },
      {
        "en": "Could you take me to the city center, please?",
        "ar": "هل يمكنك أخذي إلى وسط المدينة، من فضلك؟",
        "tag": "الوجهة"
      },
      {
        "en": "How long will it take to get there?",
        "ar": "كم من الوقت سيستغرق الوصول إلى هناك؟",
        "tag": "الوقت"
      },
      {
        "en": "Could you please turn down the music a little?",
        "ar": "هل يمكنك خفض صوت الموسيقى قليلاً من فضلك؟",
        "tag": "طلب مؤدب"
      },
      {
        "en": "Right here by the blue building is fine.",
        "ar": "هنا تماماً بجانب المبنى الأزرق مناسب جداً.",
        "tag": "النزول"
      },
      {
        "en": "Thanks for the smooth ride!",
        "ar": "شكراً على التوصيلة المريحة!",
        "tag": "وداع"
      }
    ],
    "roles": {
      "A": {
        "name": "Driver",
        "nameAr": "السائق",
        "avatar": "🚕",
        "color": "#ca8a04"
      },
      "B": {
        "name": "Passenger",
        "nameAr": "الراكب",
        "avatar": "🧑",
        "color": "#0284c7"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hi! Are you Youssef?",
        "ar": "أهلاً! هل أنت يوسف؟"
      },
      {
        "speaker": "B",
        "en": "Yes, that's me! Are we heading to Central Station?",
        "ar": "نعم، أنا هو! هل نحن متجهون إلى المحطة المركزية؟"
      },
      {
        "speaker": "A",
        "en": "Yep, I've got it right here on the GPS. Hop in!",
        "ar": "نعم، العنوان أمامي على الـ GPS. تفضل بالركوب!"
      },
      {
        "speaker": "B",
        "en": "Thanks! How is the traffic looking right now?",
        "ar": "شكراً! كيف تبدو حالة المرور الآن؟"
      },
      {
        "speaker": "A",
        "en": "A little busy on the main road, so I'll take a quick shortcut. Should be about 15 minutes.",
        "ar": "مزدحمة قليلاً على الطريق الرئيسي، لذا سأسلك طريقاً مختصراً. سنصل خلال حوالي 15 دقيقة."
      },
      {
        "speaker": "B",
        "en": "That would be awesome, my train leaves at 6:00.",
        "ar": "سيكون هذا رائعاً، قطاري يغادر الساعة 6:00."
      },
      {
        "speaker": "A",
        "en": "Don't worry, we'll make it with plenty of time. Is the temperature okay for you?",
        "ar": "لا تقلق، سنصل قبلها بوقت كافٍ. هل درجة الحرارة مناسبة لك؟"
      },
      {
        "speaker": "B",
        "en": "Yes, it's very comfortable, thank you!",
        "ar": "نعم، مريحة جداً، شكراً لك!"
      },
      {
        "speaker": "A",
        "en": "Here we are — Central Station! Should I drop you off by the main entrance?",
        "ar": "ها قد وصلنا — المحطة المركزية! هل أنزلك عند المدخل الرئيسي؟"
      },
      {
        "speaker": "B",
        "en": "Yes, right here is perfect. Thanks for the great ride!",
        "ar": "نعم، هنا تماماً ممتاز. شكراً على التوصيلة الرائعة!"
      }
    ]
  },
  {
    "id": "gym",
    "icon": "🏋️",
    "titleAr": "في الجيم والرياضة",
    "titleEn": "At the Gym",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "الاشتراك في الجيم، الحديث مع المدرب، والتمارين اليومية.",
    "color": "#f97316",
    "words": [
      {
        "en": "Membership",
        "ipa": "ميمبرشيب",
        "ar": "اشتراك / عضوية",
        "example": "How much is a monthly membership?",
        "exampleAr": "كم سعر الاشتراك الشهري؟"
      },
      {
        "en": "Workout",
        "ipa": "وورك أوت",
        "ar": "تمرين رياضي",
        "example": "I had a great workout today.",
        "exampleAr": "قمت بتمرين رائع اليوم."
      },
      {
        "en": "Warm up",
        "ipa": "وورم أب",
        "ar": "إحماء / تسخين",
        "example": "Always warm up for ten minutes first.",
        "exampleAr": "قم دائماً بالإحماء لمدة عشر دقائق أولاً."
      },
      {
        "en": "Treadmill",
        "ipa": "تريدميل",
        "ar": "جهاز المشي",
        "example": "Are you using this treadmill?",
        "exampleAr": "هل تستخدم جهاز المشي هذا؟"
      },
      {
        "en": "Personal trainer",
        "ipa": "بيرسونال ترينر",
        "ar": "مدرب شخصي",
        "example": "I'm thinking about getting a personal trainer.",
        "exampleAr": "أفكر في الاستعانة بمدرب شخصي."
      },
      {
        "en": "Locker room",
        "ipa": "لوكر روم",
        "ar": "غرفة تغيير الملابس",
        "example": "Where is the locker room?",
        "exampleAr": "أين غرفة تغيير الملابس؟"
      },
      {
        "en": "Sets",
        "ipa": "سيتس",
        "ar": "مجموعات (في التمرين)",
        "example": "How many sets do you have left?",
        "exampleAr": "كم مجموعة متبقية لديك؟"
      },
      {
        "en": "Stay hydrated",
        "ipa": "ستاي هايدريتيد",
        "ar": "اشرب ماء باستمرار",
        "example": "Remember to stay hydrated during exercise.",
        "exampleAr": "تذكر أن تشرب الماء باستمرار أثناء التمرين."
      }
    ],
    "sentences": [
      {
        "en": "Excuse me, are you using this machine?",
        "ar": "لو سمحت، هل تستخدم هذا الجهاز؟",
        "tag": "في الصالة"
      },
      {
        "en": "How many sets do you have left?",
        "ar": "كم مجموعة متبقية لديك؟",
        "tag": "في الصالة"
      },
      {
        "en": "Can we work in together?",
        "ar": "هل يمكننا التبديل على الجهاز معاً؟",
        "tag": "تعاون"
      },
      {
        "en": "I'm trying to build strength and lose weight.",
        "ar": "أحاول بناء القوة وخسارة الوزن.",
        "tag": "الهدف"
      },
      {
        "en": "What time does the gym close?",
        "ar": "متى يغلق الجيم؟",
        "tag": "استفسار"
      },
      {
        "en": "See you at tomorrow's session!",
        "ar": "أراك في تمرين الغد!",
        "tag": "وداع"
      }
    ],
    "roles": {
      "A": {
        "name": "Coach",
        "nameAr": "المدرب",
        "avatar": "🏋️",
        "color": "#f97316"
      },
      "B": {
        "name": "Member",
        "nameAr": "المشترك",
        "avatar": "💪",
        "color": "#0ea5e9"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hey! Welcome to FitZone Gym. Is it your first time here?",
        "ar": "أهلاً! مرحباً بك في جيم فيت زون. هل هذه أول مرة لك هنا؟"
      },
      {
        "speaker": "B",
        "en": "Hi! Yes, I just signed up for the monthly membership today.",
        "ar": "أهلاً! نعم، لقد اشتركت للتو في العضوية الشهرية اليوم."
      },
      {
        "speaker": "A",
        "en": "Awesome, glad to have you! What are your main fitness goals?",
        "ar": "رائع، سعداء بانضمامك! ما هي أهدافك الرياضية الرئيسية؟"
      },
      {
        "speaker": "B",
        "en": "I want to get back in shape and build some muscle.",
        "ar": "أريد استعادة لياقتي وبناء بعض العضلات."
      },
      {
        "speaker": "A",
        "en": "Great goal. I'd recommend starting with a 10-minute warm-up on the treadmill.",
        "ar": "هدف رائع. أنصحك بالبدء بإحماء لمدة 10 دقائق على جهاز المشي."
      },
      {
        "speaker": "B",
        "en": "Sounds good! Should I lift weights right after that?",
        "ar": "يبدو جيداً! هل يجب أن أرفع أوزاناً بعد ذلك مباشرة؟"
      },
      {
        "speaker": "A",
        "en": "Yes, start light today so you don't get too sore tomorrow. Focus on your form.",
        "ar": "نعم، ابدأ بأوزان خفيفة اليوم حتى لا تشعر بألم شديد غداً. ركز على أداء التمرين بشكل صحيح."
      },
      {
        "speaker": "B",
        "en": "Got it. Where is the locker room, by the way?",
        "ar": "فهمت. بالمناسبة، أين غرفة تغيير الملابس؟"
      },
      {
        "speaker": "A",
        "en": "Right down that hallway on the right. Let me know if you need a spot!",
        "ar": "مباشرة في نهاية هذا الممر على اليمين. أخبرني إذا احتجت أي مساعدة!"
      },
      {
        "speaker": "B",
        "en": "Will do, thanks Coach!",
        "ar": "سأفعل، شكراً يا كوتش!"
      }
    ]
  },
  {
    "id": "friend_catchup",
    "icon": "🎉",
    "titleAr": "مقابلة صديق قديم",
    "titleEn": "Catching Up with a Friend",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "السؤال عن الأخبار، التخطيط لخروجة، والدردشة الودية الطبيعية.",
    "color": "#ec4899",
    "words": [
      {
        "en": "Long time no see",
        "ipa": "لونج تايم نو سي",
        "ar": "مر وقت طويل لم نلتقِ فيه",
        "example": "Hey! Long time no see!",
        "exampleAr": "أهلاً! مر وقت طويل لم نلتقِ فيه!"
      },
      {
        "en": "Hang out",
        "ipa": "هانج أوت",
        "ar": "يخرج / يقضي وقتاً معاً",
        "example": "Let's hang out this weekend.",
        "exampleAr": "دعنا نخرج معاً في عطلة نهاية الأسبوع."
      },
      {
        "en": "Up to",
        "ipa": "أب تو",
        "ar": "يفعل / مشغول بـ",
        "example": "What have you been up to lately?",
        "exampleAr": "ماذا كنت تفعل مؤخراً (إيه أخبارك)؟"
      },
      {
        "en": "Busy",
        "ipa": "بيزي",
        "ar": "مشغول",
        "example": "Work has been super busy this month.",
        "exampleAr": "العمل كان مزدحماً للغاية هذا الشهر."
      },
      {
        "en": "Treat",
        "ipa": "تريت",
        "ar": "العزومة على حسابي",
        "example": "Coffee is my treat today!",
        "exampleAr": "القهوة على حسابي اليوم!"
      },
      {
        "en": "Count me in",
        "ipa": "كاونت مي إن",
        "ar": "احسبني معاك / أنا موافق",
        "example": "A movie night? Count me in!",
        "exampleAr": "سهرة سينما؟ احسبني معاك!"
      },
      {
        "en": "Miss",
        "ipa": "ميس",
        "ar": "يشتاق لـ",
        "example": "I really missed hanging out with you.",
        "exampleAr": "لقد اشتقت حقاً للخروج وقضاء الوقت معك."
      },
      {
        "en": "Text",
        "ipa": "تيكست",
        "ar": "يبعت رسالة",
        "example": "Text me when you get home.",
        "exampleAr": "ابعتلي رسالة لما توصل البيت."
      }
    ],
    "sentences": [
      {
        "en": "Hey! Long time no see! How have you been?",
        "ar": "أهلاً! بقالنا كتير ما اتقابلناش! عامل إيه؟",
        "tag": "تحية"
      },
      {
        "en": "What have you been up to lately?",
        "ar": "إيه أخبارك وبتعمل إيه الفترة دي؟",
        "tag": "السؤال عن الأخبار"
      },
      {
        "en": "We should definitely hang out soon!",
        "ar": "لازم نتقابل ونخرج قريب بالتأكيد!",
        "tag": "تخطيط"
      },
      {
        "en": "Are you free this Friday evening?",
        "ar": "هل أنت فاضي مساء الجمعة الجاية؟",
        "tag": "موعد"
      },
      {
        "en": "Count me in! That sounds like fun.",
        "ar": "احسبني معاك! ده يبدو ممتعاً جداً.",
        "tag": "موافقة"
      },
      {
        "en": "It was so good seeing you again!",
        "ar": "كان من الرائع رؤيتك مجدداً!",
        "tag": "وداع"
      }
    ],
    "roles": {
      "A": {
        "name": "Omar",
        "nameAr": "عمر",
        "avatar": "😄",
        "color": "#ec4899"
      },
      "B": {
        "name": "Nour",
        "nameAr": "نور",
        "avatar": "🙌",
        "color": "#6366f1"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Nour! Hey! Long time no see!",
        "ar": "نور! أهلاً! بقالنا كتير أوي ما اتقابلناش!"
      },
      {
        "speaker": "B",
        "en": "Omar! Oh my goodness, how have you been?",
        "ar": "عمر! يا خبر، أخبارك إيه؟"
      },
      {
        "speaker": "A",
        "en": "I've been doing really well! What have you been up to lately?",
        "ar": "أنا بخير جداً! وإنت بتعمل إيه الفترة الأخيرة؟"
      },
      {
        "speaker": "B",
        "en": "Just keeping busy with my new job and learning English every day.",
        "ar": "مشغول شوية في شغلي الجديد وبتعلم إنجليزي كل يوم."
      },
      {
        "speaker": "A",
        "en": "That's awesome! Proud of you. Are you free this Friday night?",
        "ar": "ده رائع جداً! فخور بيك. هل أنت فاضي ليلة الجمعة الجاية؟"
      },
      {
        "speaker": "B",
        "en": "Let me think... Yeah, I'm totally free! What do you have in mind?",
        "ar": "خليني أفكر... أيوه، فاضي تماماً! في بالك إيه؟"
      },
      {
        "speaker": "A",
        "en": "A few of us are going to try that new burger place downtown, then grab coffee.",
        "ar": "مجموعة منا رايحين نجرب مطعم البرجر الجديد في وسط البلد، وبعدها نشرب قهوة."
      },
      {
        "speaker": "B",
        "en": "Count me in! That sounds like so much fun.",
        "ar": "احسبني معاكم! ده يبدو ممتعاً جداً."
      },
      {
        "speaker": "A",
        "en": "Great! I'll text you the time and location tonight.",
        "ar": "ممتاز! هبعتلك رسالة بالوقت والمكان النهارده بالليل."
      },
      {
        "speaker": "B",
        "en": "Can't wait! It was so good running into you!",
        "ar": "متحمس جداً! كانت صدفة جميلة جداً إني قابلتك!"
      }
    ]
  },
  {
    "id": "bank",
    "icon": "🏦",
    "titleAr": "في البنك",
    "titleEn": "At the Bank",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "فتح حساب بنكي، التحويل، والاستفسار عن البطاقة البنكية.",
    "color": "#0f766e",
    "words": [
      {
        "en": "Account",
        "ipa": "أكاونت",
        "ar": "حساب بنكي",
        "example": "I would like to open a savings account.",
        "exampleAr": "أود فتح حساب توفير."
      },
      {
        "en": "Transfer",
        "ipa": "ترانسفير",
        "ar": "تحويل مالي",
        "example": "How long does an international transfer take?",
        "exampleAr": "كم يستغرق التحويل الدولي؟"
      },
      {
        "en": "Balance",
        "ipa": "بالانس",
        "ar": "الرصيد",
        "example": "Could I check my account balance?",
        "exampleAr": "هل يمكنني التحقق من رصيد حسابي؟"
      },
      {
        "en": "Debit card",
        "ipa": "ديبيت كارد",
        "ar": "بطاقة خصم مباشر",
        "example": "My new debit card hasn't arrived yet.",
        "exampleAr": "بطاقة الخصم الجديدة الخاصة بي لم تصل بعد."
      },
      {
        "en": "Deposit",
        "ipa": "ديبوزيت",
        "ar": "إيداع",
        "example": "I want to deposit some cash.",
        "exampleAr": "أريد إيداع بعض النقود."
      },
      {
        "en": "Withdraw",
        "ipa": "ويذدرو",
        "ar": "سحب نقدي",
        "example": "I need to withdraw two hundred dollars.",
        "exampleAr": "أحتاج لسحب مائتي دولار."
      }
    ],
    "sentences": [
      {
        "en": "I'd like to open a new bank account.",
        "ar": "أود فتح حساب بنكي جديد.",
        "tag": "حساب جديد"
      },
      {
        "en": "What documents do I need to bring?",
        "ar": "ما هي المستندات التي أحتاج لإحضارها؟",
        "tag": "استفسار"
      },
      {
        "en": "Is there a monthly fee for this account?",
        "ar": "هل هناك رسوم شهرية على هذا الحساب؟",
        "tag": "الرسوم"
      },
      {
        "en": "My card was declined at the store.",
        "ar": "تم رفض بطاقتي في المتجر.",
        "tag": "مشكلة"
      },
      {
        "en": "Can I activate mobile banking today?",
        "ar": "هل يمكنني تفعيل تطبيق البنك على الموبايل اليوم؟",
        "tag": "خدمات"
      }
    ],
    "roles": {
      "A": {
        "name": "Bank Clerk",
        "nameAr": "موظف البنك",
        "avatar": "🏦",
        "color": "#0f766e"
      },
      "B": {
        "name": "Client",
        "nameAr": "العميل",
        "avatar": "💳",
        "color": "#2563eb"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Good morning! Welcome to Metro Bank. How can I help you today?",
        "ar": "صباح الخير! أهلاً بك في مترو بنك. كيف يمكنني مساعدتك اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Hi! I'd like to open a checking account, please.",
        "ar": "أهلاً! أود فتح حساب جاري، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Of course! May I see your ID and proof of address?",
        "ar": "بالطبع! هل يمكنني رؤية بطاقة هويتك وإثبات العنوان؟"
      },
      {
        "speaker": "B",
        "en": "Sure, here is my passport and my utility bill.",
        "ar": "بالتأكيد، تفضل جواز سفري وفاتورة الكهرباء."
      },
      {
        "speaker": "A",
        "en": "Everything looks great. Would you like a debit card and mobile banking?",
        "ar": "كل شيء يبدو ممتازاً. هل تريد بطاقة خصم مباشر وتطبيق الموبايل البنكي؟"
      },
      {
        "speaker": "B",
        "en": "Yes, please! Is there any monthly fee?",
        "ar": "نعم، من فضلك! هل توجد أي رسوم شهرية؟"
      },
      {
        "speaker": "A",
        "en": "No monthly fee at all as long as you keep a small minimum balance.",
        "ar": "لا توجد أي رسوم شهرية طالما تحتفظ بحد أدنى بسيط للرصيد."
      },
      {
        "speaker": "B",
        "en": "Awesome! When will my debit card arrive?",
        "ar": "رائع! متى ستصل بطاقة الخصم الخاصة بي؟"
      },
      {
        "speaker": "A",
        "en": "It will arrive by mail in three to five business days.",
        "ar": "ستصل عبر البريد خلال ثلاثة إلى خمسة أيام عمل."
      }
    ]
  },
  {
    "id": "pharmacy",
    "icon": "💊",
    "titleAr": "في الصيدلية",
    "titleEn": "At the Pharmacy",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "شراء الأدوية، السؤال عن البدائل، ومعرفة الجرعة والآثار الجانبية.",
    "color": "#10b981",
    "words": [
      {
        "en": "Painkiller",
        "ipa": "بين كيلر",
        "ar": "مسكن للألم",
        "example": "Can you recommend a mild painkiller?",
        "exampleAr": "هل يمكنك ترشيح مسكن ألم خفيف؟"
      },
      {
        "en": "Vitamins",
        "ipa": "فايتامينز",
        "ar": "فيتامينات",
        "example": "I'm looking for Vitamin C tablets.",
        "exampleAr": "أبحث عن أقراص فيتامين سي."
      },
      {
        "en": "Side effects",
        "ipa": "سايد إيفيكتس",
        "ar": "آثار جانبية",
        "example": "Does this medicine have any side effects?",
        "exampleAr": "هل لهذا الدواء أي آثار جانبية؟"
      },
      {
        "en": "Drowsy",
        "ipa": "دراوزي",
        "ar": "نعسان / يسبب النعاس",
        "example": "Will this cough syrup make me drowsy?",
        "exampleAr": "هل دواء الكحة هذا سيسبب لي النعاس؟"
      },
      {
        "en": "Over-the-counter",
        "ipa": "أوفر ذا كاونتر",
        "ar": "بدون روشتة",
        "example": "Is this available over-the-counter?",
        "exampleAr": "هل هذا متوفر بدون روشتة طبية؟"
      },
      {
        "en": "Bandage",
        "ipa": "بانديدج",
        "ar": "لاصق طبي / ضمادة",
        "example": "I need a box of adhesive bandages.",
        "exampleAr": "أحتاج علبة لاصق طبي."
      }
    ],
    "sentences": [
      {
        "en": "I have a prescription to pick up.",
        "ar": "لدي روشتة أريد صرفها.",
        "tag": "صرف دواء"
      },
      {
        "en": "Do you have something for a stuffy nose?",
        "ar": "هل لديكم شيء لانسداد الأنف؟",
        "tag": "طلب علاج"
      },
      {
        "en": "How many times a day should I take this?",
        "ar": "كم مرة في اليوم يجب أن آخذ هذا؟",
        "tag": "الجرعة"
      },
      {
        "en": "Will this make me sleepy?",
        "ar": "هل سيسبب لي هذا النعاس؟",
        "tag": "آثار جانبية"
      },
      {
        "en": "Do you have a generic brand for this?",
        "ar": "هل لديكم بديل بنفس المادة الفعالة؟",
        "tag": "بديل"
      }
    ],
    "roles": {
      "A": {
        "name": "Pharmacist",
        "nameAr": "الصيدلي",
        "avatar": "👨‍⚕️",
        "color": "#10b981"
      },
      "B": {
        "name": "Customer",
        "nameAr": "العميل",
        "avatar": "🙋",
        "color": "#3b82f6"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Hello! How can I help you today?",
        "ar": "أهلاً! كيف يمكنني مساعدتك اليوم؟"
      },
      {
        "speaker": "B",
        "en": "Hi! Do you have something for seasonal allergies?",
        "ar": "أهلاً! هل لديكم شيء لحساسية الموسم؟"
      },
      {
        "speaker": "A",
        "en": "Yes, we have non-drowsy allergy tablets right here.",
        "ar": "نعم، لدينا أقراص للحساسية لا تسبب النعاس هنا تماماً."
      },
      {
        "speaker": "B",
        "en": "Great! How often should I take them?",
        "ar": "رائع! كم مرة يجب أن آخذها؟"
      },
      {
        "speaker": "A",
        "en": "Just one tablet every 24 hours, with a glass of water.",
        "ar": "قرص واحد فقط كل 24 ساعة، مع كوب من الماء."
      },
      {
        "speaker": "B",
        "en": "Should I take it before or after food?",
        "ar": "هل آخذه قبل الأكل أم بعده؟"
      },
      {
        "speaker": "A",
        "en": "You can take it with or without food — either way is fine.",
        "ar": "يمكنك أخذه مع الطعام أو بدونه — كلاهما مناسب."
      },
      {
        "speaker": "B",
        "en": "Perfect, I'll take one box. Thank you!",
        "ar": "ممتاز، سآخذ علبة واحدة. شكراً لك!"
      }
    ]
  },
  {
    "id": "cinema",
    "icon": "🎬",
    "titleAr": "في السينما",
    "titleEn": "At the Cinema",
    "level": "مبتدئ",
    "levelEn": "Beginner",
    "descriptionAr": "حجز التذاكر، اختيار المقاعد، وطلب الفشار والمشروبات.",
    "color": "#7c3aed",
    "words": [
      {
        "en": "Ticket",
        "ipa": "تيكيت",
        "ar": "تذكرة",
        "example": "Two tickets for the 8 PM show, please.",
        "exampleAr": "تذكرتان لعرض الساعة 8 مساءً، من فضلك."
      },
      {
        "en": "Popcorn",
        "ipa": "بوب كورن",
        "ar": "فشار",
        "example": "Let's get a large salted popcorn.",
        "exampleAr": "دعنا نأخذ فشاراً كبيراً مملحاً."
      },
      {
        "en": "Showtime",
        "ipa": "شو تايم",
        "ar": "موعد العرض",
        "example": "What is the next showtime for this movie?",
        "exampleAr": "ما هو موعد العرض القادم لهذا الفيلم؟"
      },
      {
        "en": "Subtitles",
        "ipa": "ساب تايتلز",
        "ar": "ترجمة الفيلم",
        "example": "Does the movie have Arabic subtitles?",
        "exampleAr": "هل الفيلم مترجم للعربية؟"
      },
      {
        "en": "Sold out",
        "ipa": "سولد أوت",
        "ar": "نفدت التذاكر",
        "example": "The 7 PM show is completely sold out.",
        "exampleAr": "عرض الساعة 7 مساءً نفدت تذاكره بالكامل."
      },
      {
        "en": "Screen",
        "ipa": "سكرين",
        "ar": "قاعة العرض / الشاشة",
        "example": "Your movie is playing in Screen 4.",
        "exampleAr": "فيلمك يُعرض في القاعة رقم 4."
      }
    ],
    "sentences": [
      {
        "en": "Two tickets for the action movie, please.",
        "ar": "تذكرتان لفيلم الأكشن، من فضلك.",
        "tag": "حجز"
      },
      {
        "en": "Are there any seats left in the middle?",
        "ar": "هل توجد أي مقاعد متاحة في المنتصف؟",
        "tag": "المقاعد"
      },
      {
        "en": "What time does the movie end?",
        "ar": "متى ينتهي الفيلم؟",
        "tag": "الوقت"
      },
      {
        "en": "Can I get a combo with popcorn and soda?",
        "ar": "هل يمكنني أخذ وجبة فشار مع مشروب غازي؟",
        "tag": "سناكس"
      },
      {
        "en": "Enjoy the movie!",
        "ar": "استمتع بالفيلم!",
        "tag": "تحية"
      }
    ],
    "roles": {
      "A": {
        "name": "Ticket Seller",
        "nameAr": "موظف التذاكر",
        "avatar": "🎟️",
        "color": "#7c3aed"
      },
      "B": {
        "name": "Moviegoer",
        "nameAr": "المشاهد",
        "avatar": "🍿",
        "color": "#ec4899"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Welcome to Star Cinema! Which movie would you like to see?",
        "ar": "أهلاً بك في ستار سينما! أي فيلم تود مشاهدته؟"
      },
      {
        "speaker": "B",
        "en": "Hi! Two tickets for the 8:30 show of Horizon, please.",
        "ar": "أهلاً! تذكرتان لعرض الساعة 8:30 لفيلم هورايزون، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Sure! Where would you like to sit? Rows F and G are open in the center.",
        "ar": "بالتأكيد! أين تفضل الجلوس؟ الصفان F و G متاحان في المنتصف."
      },
      {
        "speaker": "B",
        "en": "Row G in the middle sounds perfect!",
        "ar": "الصف G في المنتصف يبدو ممتازاً!"
      },
      {
        "speaker": "A",
        "en": "Great! Would you like to add a popcorn and drink combo?",
        "ar": "رائع! هل تود إضافة كومبو فشار ومشروب؟"
      },
      {
        "speaker": "B",
        "en": "Yes, one large caramel popcorn and two sodas, please.",
        "ar": "نعم، فشار كراميل كبير واحد واثنين مشروب غازي، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Here are your tickets. It's in Screen 5 on the left. Enjoy the show!",
        "ar": "تفضل تذاكرك. العرض في القاعة رقم 5 على اليسار. استمتع بالعرض!"
      },
      {
        "speaker": "B",
        "en": "Thank you so much!",
        "ar": "شكراً جزيلاً لك!"
      }
    ]
  },
  {
    "id": "support",
    "icon": "🎧",
    "titleAr": "مكالمة خدمة العملاء",
    "titleEn": "Customer Support Call",
    "level": "متوسط",
    "levelEn": "Intermediate",
    "descriptionAr": "الإبلاغ عن مشكلة في طلب أونلاين، الاستبدال، أو مشكلة الإنترنت.",
    "color": "#0284c7",
    "words": [
      {
        "en": "Order number",
        "ipa": "أوردر نامبر",
        "ar": "رقم الطلب",
        "example": "Could you share your order number?",
        "exampleAr": "هل يمكنك مشاركة رقم طلبك؟"
      },
      {
        "en": "Damaged",
        "ipa": "داميدجد",
        "ar": "تالف / مكسور",
        "example": "The package arrived damaged.",
        "exampleAr": "وصلت الشحنة تالفة."
      },
      {
        "en": "Replacement",
        "ipa": "ريبليسمنت",
        "ar": "بديل / استبدال",
        "example": "We can send you a free replacement.",
        "exampleAr": "يمكننا إرسال بديل مجاني لك."
      },
      {
        "en": "Tracking",
        "ipa": "تراكينج",
        "ar": "تتبع الشحنة",
        "example": "My tracking link hasn't updated.",
        "exampleAr": "رابط تتبع الشحنة لم يتحدث."
      },
      {
        "en": "Issue",
        "ipa": "إيشو",
        "ar": "مشكلة",
        "example": "I'm calling about an issue with my order.",
        "exampleAr": "أتصل بخصوص مشكلة في طلبي."
      },
      {
        "en": "Resolve",
        "ipa": "ريزولف",
        "ar": "يحل (المشكلة)",
        "example": "We'll resolve this as quickly as possible.",
        "exampleAr": "سنحل هذا الأمر بأسرع ما يمكن."
      }
    ],
    "sentences": [
      {
        "en": "I'm calling about an order I placed last week.",
        "ar": "أتصل بخصوص طلب قمت به الأسبوع الماضي.",
        "tag": "البداية"
      },
      {
        "en": "I received the wrong item.",
        "ar": "استلمت منتجاً خاطئاً.",
        "tag": "المشكلة"
      },
      {
        "en": "Can I get a replacement or a full refund?",
        "ar": "هل يمكنني الحصول على استبدال أو استرجاع كامل للمبلغ؟",
        "tag": "الحل"
      },
      {
        "en": "Thank you for sorting this out so quickly.",
        "ar": "شكراً لحل هذا الأمر بهذه السرعة.",
        "tag": "شكر"
      },
      {
        "en": "Will I receive a confirmation email?",
        "ar": "هل سأستلم رسالة تأكيد عبر البريد الإلكتروني؟",
        "tag": "متابعة"
      }
    ],
    "roles": {
      "A": {
        "name": "Support Agent",
        "nameAr": "موظف الدعم",
        "avatar": "🎧",
        "color": "#0284c7"
      },
      "B": {
        "name": "Customer",
        "nameAr": "العميل",
        "avatar": "📦",
        "color": "#f97316"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Thank you for calling TechStore Support. My name is Adam. How can I assist you?",
        "ar": "شكراً لاتصالك بدعم تيك ستور. اسمي آدم. كيف يمكنني مساعدتك؟"
      },
      {
        "speaker": "B",
        "en": "Hi Adam. I received my headphones today, but the box was damaged and one side isn't working.",
        "ar": "أهلاً آدم. استلمت سماعاتي اليوم، لكن العلبة كانت تالفة وأحد الجانبين لا يعمل."
      },
      {
        "speaker": "A",
        "en": "I'm really sorry about that! Could you give me your order number so I can look it up?",
        "ar": "أنا آسف جداً على ذلك! هل يمكنك إعطائي رقم طلبك لأبحث عنه؟"
      },
      {
        "speaker": "B",
        "en": "Yes, it's TS-4092.",
        "ar": "نعم، الرقم هو TS-4092."
      },
      {
        "speaker": "A",
        "en": "Got it, thank you. Would you prefer a free replacement or a full refund?",
        "ar": "وجدته، شكراً لك. هل تفضل استبدالاً مجانياً أم استرجاعاً كاملاً للمبلغ؟"
      },
      {
        "speaker": "B",
        "en": "A replacement would be great, please.",
        "ar": "الاستبدال سيكون رائعاً، من فضلك."
      },
      {
        "speaker": "A",
        "en": "Done! I've shipped a brand-new pair with express delivery, and you'll get a confirmation email shortly.",
        "ar": "تم! لقد شحنت زوجاً جديداً تماماً بتوصيل سريع، وستصلك رسالة تأكيد قريباً."
      },
      {
        "speaker": "B",
        "en": "That was super helpful. Thank you, Adam!",
        "ar": "هذا كان مفيداً للغاية. شكراً لك يا آدم!"
      }
    ]
  },
  {
    "id": "negotiation",
    "icon": "📈",
    "titleAr": "التفاوض على الراتب والعرض",
    "titleEn": "Salary Negotiation",
    "level": "متقدم",
    "levelEn": "Upper-Intermediate",
    "descriptionAr": "مناقشة عرض العمل، التفاوض باحترافية على الراتب والمزايا.",
    "color": "#be185d",
    "words": [
      {
        "en": "Offer",
        "ipa": "أوفر",
        "ar": "عرض عمل",
        "example": "Thank you so much for the generous offer.",
        "exampleAr": "شكراً جزيلاً على عرض العمل الكريم."
      },
      {
        "en": "Compensation",
        "ipa": "كومبينسيشن",
        "ar": "الراتب والمزايا الإجمالية",
        "example": "Let's discuss the total compensation package.",
        "exampleAr": "دعنا نناقش حزمة الراتب والمزايا الإجمالية."
      },
      {
        "en": "Market rate",
        "ipa": "ماركت ريت",
        "ar": "متوسط السوق",
        "example": "Based on the market rate, I was expecting a bit more.",
        "exampleAr": "بناءً على متوسط السوق، كنت أتوقع أكثر قليلاً."
      },
      {
        "en": "Flexible",
        "ipa": "فليكسبل",
        "ar": "مرن",
        "example": "Is there any flexibility on the base salary?",
        "exampleAr": "هل هناك أي مرونة في الراتب الأساسي؟"
      },
      {
        "en": "Benefits",
        "ipa": "بينفيتس",
        "ar": "مزايا وظيفية (تأمين، إجازات)",
        "example": "The health benefits are very competitive.",
        "exampleAr": "مزايا التأمين الصحي تنافسية جداً."
      },
      {
        "en": "Value",
        "ipa": "فاليو",
        "ar": "قيمة مضافة",
        "example": "I'm confident I can bring strong value to the team.",
        "exampleAr": "أنا واثق أنني سأقدم قيمة كبيرة للفريق."
      }
    ],
    "sentences": [
      {
        "en": "I'm really excited about joining the team.",
        "ar": "أنا متحمس حقاً للانضمام إلى الفريق.",
        "tag": "حماس"
      },
      {
        "en": "Is there room to negotiate the base salary?",
        "ar": "هل هناك مجال للتفاوض على الراتب الأساسي؟",
        "tag": "تفاوض"
      },
      {
        "en": "Based on my experience, I was hoping for something closer to $4,500.",
        "ar": "بناءً على خبرتي، كنت آمل في رقم أقرب لـ 4500 دولار.",
        "tag": "عرض مضاد"
      },
      {
        "en": "Could I take a day or two to review the offer?",
        "ar": "هل يمكنني أخذ يوم أو يومين لمراجعة العرض؟",
        "tag": "طلب وقت"
      },
      {
        "en": "That sounds fair — I'd be happy to accept!",
        "ar": "هذا يبدو عادلاً — يسعدني قبول العرض!",
        "tag": "موافقة"
      }
    ],
    "roles": {
      "A": {
        "name": "HR Manager",
        "nameAr": "مدير الموارد البشرية",
        "avatar": "👩‍💼",
        "color": "#be185d"
      },
      "B": {
        "name": "Candidate",
        "nameAr": "المرشح للوظيفة",
        "avatar": "🧑‍💻",
        "color": "#4f46e5"
      }
    },
    "dialogue": [
      {
        "speaker": "A",
        "en": "Congratulations! The team loved talking to you, and we'd love to offer you the role.",
        "ar": "تهانينا! أحب الفريق التحدث معك، ويسعدنا أن نعرض عليك الوظيفة."
      },
      {
        "speaker": "B",
        "en": "Thank you so much! I'm genuinely excited about the team and the projects.",
        "ar": "شكراً جزيلاً! أنا متحمس بصدق للفريق والمشاريع."
      },
      {
        "speaker": "A",
        "en": "We sent over the offer letter with a starting salary of $3,800 per month. What do you think?",
        "ar": "أرسلنا لك خطاب العرض براتب يبدأ من 3800 دولار شهرياً. ما رأيك؟"
      },
      {
        "speaker": "B",
        "en": "I really appreciate the offer. Based on my experience and the market rate, is there any flexibility to move closer to $4,200?",
        "ar": "أقدر العرض حقاً. بناءً على خبرتي ومتوسط السوق، هل هناك أي مرونة للاقتراب من 4200 دولار؟"
      },
      {
        "speaker": "A",
        "en": "That's a fair ask. Let me check our budget... We can meet you at $4,100 plus a performance bonus.",
        "ar": "هذا طلب منطقي. دعني أتحقق من الميزانية... يمكننا الوصول إلى 4100 دولار بالإضافة إلى مكافأة أداء."
      },
      {
        "speaker": "B",
        "en": "That sounds very fair! Thank you for working with me on this. I'm happy to accept!",
        "ar": "هذا يبدو عادلاً جداً! شكراً لتعاونكم معي في هذا الأمر. يسعدني قبول العرض!"
      },
      {
        "speaker": "A",
        "en": "Wonderful! Welcome aboard — we'll send the updated contract today.",
        "ar": "رائع! أهلاً بك معنا — سنرسل لك العقد المُحدّث اليوم."
      }
    ]
  }
];
