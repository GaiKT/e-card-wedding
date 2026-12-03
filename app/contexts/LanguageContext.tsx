"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "th" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Hero
    "hero.badge": "Just Married",
    "hero.titleLine1": "Our Forever",
    "hero.titleLine2": "Has Begun",
    "hero.names": "Natthapong & Natthapon",
    "hero.date": "Married on Wednesday, 19th November 2025",
    "hero.description":
      "Thank you for every bit of love and every blessing. This is where we keep the moments that matter and where our life together begins.",
    "hero.viewPhotos": "Wedding Photos",
    "hero.readBlessings": "Read Blessings",
    "hero.exploreStory": "Explore Our Story",

    // Navigation
    "nav.home": "Home",
    "nav.together": "Together",
    "nav.story": "Our Story",
    "nav.recap": "Wedding Day",
    "nav.gallery": "Gallery",
    "nav.blessings": "Blessings",
    "nav.capsule": "Time Capsule",

    // Together (count-up)
    "together.title": "Together Since",
    "together.description":
      "Every second since we said “I do” — and still counting.",
    "together.years": "Years",
    "together.months": "Months",
    "together.days": "Days",
    "together.happyAnniversary": "Happy {n} Year Anniversary!",
    "together.since": "Since 19 November 2025, 09:09",
    "together.yearLabel": "Year {n}",
    "together.dotsLegend": "1 dot = 1 day",
    "together.passedSuffix": "days married so far",
    "together.untilNext": "{n} days until our anniversary no. {k}",
    "together.dotsAnniversary": "Anniversary",
    "together.dotsToday": "Today",
    "together.dotsAria": "One dot for each of the {n} days we have been married",

    // Our Story Section
    "story.title": "Our Love Story",
    "story.description":
      "Every love story is beautiful, but ours is our favorite. Here's the journey that led us to this magical moment.",
    "story.firstMeet": "First Meeting",
    "story.firstMeetDate": "Winter 2016",
    "story.firstMeetDesc":
      "It was a beautiful winter day when we first met at a mutual friend's party. Our connection was instant, and we spent the entire evening talking and laughing together.",
    "story.feeling": "Feeling in Love",
    "story.feelingDate": "Every Day",
    "story.feelingDesc":
      "We share so many interests like gaming, watching anime, and singing. What used to be solo activities became so much more joyful with her in my life.",
    "story.firstDate": "Our First Date",
    "story.firstDateDate": "Before Valentine's Day 2017",
    "story.firstDateDesc":
      "Our first date was a magical evening filled with laughter and connection. We explored the city together, sharing stories and dreams over a candlelit dinner.",
    "story.pet": "Pets",
    "story.petDate": "Summer 2018",
    "story.petDesc":
      "We both love pets very much, having rabbits, hamsters, and cats. They bring so much life to our home. We couldn't include pictures of all of them, but we love each one dearly (the cats in the picture are named 'Sunny and Mary' from the pirate ship in One Piece).",
    "story.bigtrip": "Our First Big Trip",
    "story.bigtripDate": "Rainy 2024",
    "story.bigtripDesc":
      "We are both introverts who enjoy spending time together in quiet places. This trip was a great opportunity to create new memories. We went to Koh Larn for 3 days and 2 nights, and it was a trip full of fun and adventure. It was a very good memory.",
    "story.proposal": "The Proposal",
    "story.proposalDate": "27th November 2024",
    "story.proposalDesc":
      "In a moment filled with love and anticipation, I proposed to my partner in our favorite spot, surrounded by the beauty of nature. It was a heartfelt moment that we will cherish forever.",
    "story.andNow": "And Now...",
    "story.nextChapter":
      "On 19 November 2025 we said “I do” surrounded by the people we love most. This is where the next chapter of our story begins.",
    "story.forever": "Forever & Always",

    // Wedding day recap
    "recap.title": "Our Wedding Day",
    "recap.description":
      "A look back at the morning we became family — moment by moment.",
    "recap.date": "19 November 2025",
    "recap.timeSuffix": "",
    "recap.viewPhotos": "View photos",
    "recap.arrival": "Khan Maak Procession",
    "recap.arrivalDesc": "Family and friends danced the khan maak procession to the hall.",
    "recap.monks": "Buddhist Ceremony",
    "recap.monksDesc": "Monks offered blessings for an auspicious start to our marriage.",
    "recap.ceremony": "Khan Maak Procession & Wedding Ceremony",
    "recap.ceremonyDesc":
      "The procession, the vows and the rings — the moment Gai & Donut became husband and wife.",
    "recap.waterBlessing": "Water Pouring Ceremony",
    "recap.waterBlessingDesc":
      "Our elders poured blessed water and gave us their wishes for a happy life together.",
    "recap.lunch": "Photos with Our Guests",
    "recap.lunchDesc": "Laughter, a good meal, and a photo with everyone we love.",

    // Invitation keepsake
    "invitation.title": "Our Invitation Card",
    "invitation.description":
      "The card that brought everyone together — kept here as a memory.",
    "invitation.front": "Front",
    "invitation.back": "Back",

    // Gallery
    "gallery.title": "Our Gallery",
    "gallery.description":
      "Moments from our wedding day and the pre-wedding shoot that came before it.",
    "gallery.preWedding": "Pre-wedding",
    "gallery.carousel": "Carousel",
    "gallery.grid": "Grid",
    "gallery.loadMore": "Load more",
    "gallery.original": "Original file",
    "gallery.capturedMemories": "Captured Memories",
    "gallery.memoriesDesc":
      "Spotted yourself? Every photo from the day is in our shared album — feel free to download your favourites.",
    "gallery.viewFull": "View as grid",
    "gallery.allPhotosDrive": "All photos on Google Drive",

    // Blessings
    "blessings.title": "Blessings",
    "blessings.description":
      "{n} messages of love from our family and friends. We read every single one.",
    "blessings.ofTheDay": "Blessing of the day",
    "blessings.another": "Show another",
    "blessings.search": "Search by name or message",
    "blessings.noResults": "No blessings match your search.",
    "blessings.showMore": "Show more",
    "blessings.readMore": "Read more",

    // Time capsule
    "capsule.title": "Time Capsule",
    "capsule.description":
      "Letters we wrote to our future selves. Each one opens on its own day.",
    "capsule.opensOn": "Opens on",
    "capsule.daysLeft": "{n} days to go",
    "capsule.tapToRead": "Tap to read 💌",
    "capsule.refresh": "Unlocked! Refresh the page to read",
    "capsule.close": "Close",
    "capsule.note": "Letters appear here automatically on their opening day.",

    // Thank you
    "thanks.title": "Thank You",
    "thanks.message":
      "To everyone who came, sent a blessing, helped behind the scenes or cheered us on from afar — thank you.\nYour love made our day more beautiful than we ever imagined, and we will carry it with us for the rest of our lives.",
    "thanks.signature": "With love, Gai & Donut",
  },
  th: {
    // Hero
    "hero.badge": "Just Married",
    "hero.titleLine1": "เราแต่งงาน",
    "hero.titleLine2": "กันแล้ว!",
    "hero.names": "ณัฐพงษ์ & ณัฐพร",
    "hero.date": "แต่งงานเมื่อวันพุธที่ 19 พฤศจิกายน 2568",
    "hero.description":
      "ขอบคุณทุกความรักและทุกคำอวยพร ที่นี่คือที่เก็บช่วงเวลาสำคัญของเรา และจุดเริ่มต้นของชีวิตคู่",
    "hero.viewPhotos": "ดูภาพวันงาน",
    "hero.readBlessings": "อ่านคำอวยพร",
    "hero.exploreStory": "ดูเรื่องราวของเรา",

    // Navigation
    "nav.home": "หน้าแรก",
    "nav.together": "เวลาของเรา",
    "nav.story": "เรื่องราวของเรา",
    "nav.recap": "วันแต่งงาน",
    "nav.gallery": "ภาพถ่าย",
    "nav.blessings": "คำอวยพร",
    "nav.capsule": "ไทม์แคปซูล",

    // Together (count-up)
    "together.title": "เราแต่งงานกันมาแล้ว",
    "together.description":
      "ทุกวินาทีนับตั้งแต่วันที่เราตกลงใช้ชีวิตร่วมกัน และยังนับต่อไปเรื่อยๆ",
    "together.years": "ปี",
    "together.months": "เดือน",
    "together.days": "วัน",
    "together.happyAnniversary": "สุขสันต์วันครบรอบแต่งงาน {n} ปี!",
    "together.since": "นับตั้งแต่ 19 พฤศจิกายน 2568 เวลา 09:09 น.",
    "together.yearLabel": "ปีที่ {n}",
    "together.dotsLegend": "1 จุด = 1 วัน",
    "together.passedSuffix": "วันที่ใช้ชีวิตคู่มาแล้ว",
    "together.untilNext": "อีก {n} วัน ถึงวันครบรอบ {k} ปี",
    "together.dotsAnniversary": "วันครบรอบ",
    "together.dotsToday": "วันนี้",
    "together.dotsAria": "จุดแทนทุกวันที่เราแต่งงานกัน รวม {n} วัน",

    // Our Story Section
    "story.title": "เรื่องราวความรักของเรา",
    "story.description":
      "เรื่องราวความรักทุกเรื่องล้วนสวยงาม แต่เรื่องของเราคือเรื่องโปรดของเรา นี่คือการเริ่มต้นเส้นทางของเราที่นำไปสู่ช่วงเวลาวิเศษนี้",
    "story.firstMeet": "การพบครั้งแรก",
    "story.firstMeetDate": "ฤดูหนาว 2016",
    "story.firstMeetDesc":
      "เราเจอกันครั้งแรกในเช้าวันเกิดของเธอ หลังจากที่เรารู้จักกันทาง Facebook ผมตั้งใจนำของขวัญวันเกิดไปให้เธอที่บ้าน การเจอกันครั้งนั้นทำผมเขินเอามากๆ และเราก็เริ่มคบกันจนความสัมพันธ์ของเราดีขึ้นเรื่อยๆ จนกลายเป็นความรักในที่สุด",
    "story.feeling": "ความรู้สึกรัก",
    "story.feelingDate": "ตลอดเวลา",
    "story.feelingDesc":
      "เราชอบอะไรคล้ายๆกัน เล่นเกม ดูการ์ตูน ร้องเพลง จากที่เคยทำคนเดียว พอมีเธอเข้ามาในชีวิตก็ทำให้มีความสุขมากขึ้นไปอีกมากๆ",
    "story.firstDate": "เดทครั้งแรก",
    "story.firstDateDate": "ก่อนวันวาเลนไทน์ 2017",
    "story.firstDateDesc":
      "เดทอย่างเป็นทางการครั้งแรกของเราคือร้านคาเฟ่ชื่อ 'ร้านนั่งเล่น' เราใช้เวลาทั้งวันคุยกัน หัวเราะ และแบ่งปันความฝัน ถึงปัจจุบันร้านนี้จะปิดทำการไปแล้ว แต่ความทรงจำของเรายังคงอยู่ครบ",
    "story.pet": "สัตว์เลี้ยงของเรา",
    "story.petDate": "ฤดูร้อน 2018",
    "story.petDesc":
      "เราสองคนชอบเลี้ยงสัตว์เลี้ยงมากๆ มีทั้ง กระต่าย หนู และแมว พวกมันทำให้บ้านของเรามีชีวิตชีวามากขึ้น เอารูปทุกตัวมาใส่ไม่ได้ทั้งหมด แต่เราก็รักพวกมันทุกตัว (แมวในรูปชื่อว่า 'ซันนี่ และ แมรี่' มาจากเรือของกลุ่มโจรสลัด วันพีช)",
    "story.bigtrip": "การเที่ยวใหญ่ครั้งแรกของเรา",
    "story.bigtripDate": "ฤดูฝน 2024",
    "story.bigtripDesc":
      "เราสองคนเป็น introvert ที่ชอบใช้เวลาร่วมกันในที่เงียบสงบ การเดินทางครั้งนี้จึงเป็นโอกาสที่ดีในการสร้างความทรงจำใหม่ๆ เราไปเที่ยวที่เกาะล้านกัน 3 วัน 2 คืน เป็นทริปที่เต็มไปด้วยความสนุกสนานและการผจญภัย เป็นความทรงจำที่ดีมากๆ",
    "story.proposal": "การขอแต่งงาน",
    "story.proposalDate": "27 พฤศจิกายน 2024",
    "story.proposalDesc":
      "หลังจากที่เราคบกันมาได้ 9 ปี เราสองคนปรับตัวเข้าหากันและคอยปรับปรุงดูแลความสัมพันธ์มาโดยตลอด จนในที่สุดก็ถึงวันที่ผมขอเธอแต่งงานที่บ้านของเธอ มีการเซอร์ไพรส์เล็กๆ น้อยๆ ตามสไตล์ introvert แบบเรา และเธอก็ตอบตกลงด้วยความสุขใจ",
    "story.andNow": "และตอนนี้...",
    "story.nextChapter":
      "วันที่ 19 พฤศจิกายน 2568 เราได้แต่งงานกันต่อหน้าครอบครัวและเพื่อนที่รัก และนี่คือจุดเริ่มต้นของบทใหม่ในเรื่องราวของเรา",
    "story.forever": "เสมอ & ตลอดไป",

    // Wedding day recap
    "recap.title": "ย้อนวันแต่งงาน",
    "recap.description":
      "ย้อนดูเช้าวันที่เรากลายเป็นครอบครัวเดียวกัน ทีละช่วงเวลา",
    "recap.date": "19 พฤศจิกายน 2568",
    "recap.timeSuffix": "น.",
    "recap.viewPhotos": "ดูรูปช่วงนี้",
    "recap.arrival": "แห่ขันหมาก",
    "recap.arrivalDesc": "ครอบครัวและเพื่อนๆ ร่วมขบวนแห่ขันหมากมาถึงศาลา",
    "recap.monks": "พิธีสงฆ์",
    "recap.monksDesc": "พระสงฆ์เจริญพระพุทธมนต์ เพื่อความเป็นสิริมงคลของชีวิตคู่",
    "recap.ceremony": "แห่ขันหมาก และพิธีแต่งงาน",
    "recap.ceremonyDesc":
      "ขบวนขันหมาก การสวมแหวน และช่วงเวลาที่ไก่ & โดนัท ได้เป็นสามีภรรยากัน",
    "recap.waterBlessing": "รดน้ำสังข์",
    "recap.waterBlessingDesc":
      "ญาติผู้ใหญ่รดน้ำสังข์และให้พรให้เราใช้ชีวิตคู่อย่างมีความสุข",
    "recap.lunch": "ถ่ายรูปกับแขก",
    "recap.lunchDesc": "เสียงหัวเราะ อาหารอร่อย และรูปหมู่กับทุกคนที่เรารัก",

    // Invitation keepsake
    "invitation.title": "การ์ดเชิญงานแต่งงาน",
    "invitation.description":
      "การ์ดใบนี้พาทุกคนมาพบกันในวันสำคัญ เราเก็บไว้ตรงนี้เป็นความทรงจำ",
    "invitation.front": "ด้านหน้า",
    "invitation.back": "ด้านหลัง",

    // Gallery
    "gallery.title": "ภาพความทรงจำ",
    "gallery.description": "ภาพจากวันแต่งงาน และภาพพรีเวดดิ้งก่อนถึงวันสำคัญ",
    "gallery.preWedding": "พรีเวดดิ้ง",
    "gallery.carousel": "สไลด์โชว์",
    "gallery.grid": "ตาราง",
    "gallery.loadMore": "ดูเพิ่ม",
    "gallery.original": "ไฟล์ต้นฉบับ",
    "gallery.capturedMemories": "ความทรงจำที่เก็บไว้",
    "gallery.memoriesDesc":
      "เจอตัวเองในรูปไหม? รูปทั้งหมดของวันงานอยู่ในอัลบั้ม ดาวน์โหลดเก็บไว้ได้เลย",
    "gallery.viewFull": "ดูแบบตาราง",
    "gallery.allPhotosDrive": "ดูรูปทั้งหมดใน Google Drive",

    // Blessings
    "blessings.title": "คำอวยพร",
    "blessings.description":
      "{n} ข้อความจากครอบครัวและเพื่อนๆ เราอ่านทุกข้อความด้วยความซาบซึ้ง",
    "blessings.ofTheDay": "คำอวยพรประจำวัน",
    "blessings.another": "สุ่มข้อความอื่น",
    "blessings.search": "ค้นหาชื่อหรือข้อความ",
    "blessings.noResults": "ไม่พบคำอวยพรที่ค้นหา",
    "blessings.showMore": "ดูเพิ่ม",
    "blessings.readMore": "อ่านต่อ",

    // Time capsule
    "capsule.title": "ไทม์แคปซูล",
    "capsule.description":
      "จดหมายที่เราเขียนถึงตัวเองในอนาคต แต่ละฉบับจะเปิดอ่านได้ในวันของมัน",
    "capsule.opensOn": "เปิดได้วันที่",
    "capsule.daysLeft": "อีก {n} วัน",
    "capsule.tapToRead": "แตะเพื่ออ่าน 💌",
    "capsule.refresh": "ถึงเวลาแล้ว! รีเฟรชหน้าเพื่ออ่าน",
    "capsule.close": "ปิด",
    "capsule.note": "จดหมายจะขึ้นมาให้อ่านเองเมื่อถึงวันเปิด",

    // Thank you
    "thanks.title": "ขอบคุณ",
    "thanks.message":
      "ขอบคุณทุกคนที่มาร่วมงาน ส่งคำอวยพร ช่วยงานเบื้องหลัง หรือส่งกำลังใจมาจากที่ไกล\nความรักของทุกคนทำให้วันของเราสวยงามเกินกว่าที่เคยฝันไว้ และเราจะเก็บความรู้สึกนี้ไว้ตลอดไป",
    "thanks.signature": "ด้วยรัก ไก่ & โดนัท",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguage] = useState<Language>("th");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("wedding-language") as Language;
    if (savedLanguage && ["th", "en"].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("wedding-language", lang);
  };

  const t = (key: string): string => {
    return (translations[language] as Record<string, string>)[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage: handleSetLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
