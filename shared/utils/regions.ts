/**
 * Uzbekistan's 14 regions and their districts and district-level cities, for the 'where do you
 * study' questions in onboarding and settings. District names are in Uzbek Latin in every
 * language, as schools and documents write them. A district is stored by its name.
 */
export interface Region { code: string, name: { uz: string, ru: string, en: string }, districts: string[] }

export const REGIONS: Region[] = [
  { code: 'qr', name: { uz: 'Qoraqalpog‘iston Respublikasi', ru: 'Республика Каракалпакстан', en: 'Republic of Karakalpakstan' }, districts: [
    'Nukus shahri', 'Amudaryo tumani', 'Beruniy tumani', 'Bo‘zatov tumani', 'Chimboy tumani', 'Ellikqal’a tumani', 'Kegeyli tumani', 'Mo‘ynoq tumani', 'Nukus tumani', 'Qanliko‘l tumani', 'Qo‘ng‘irot tumani', 'Qorao‘zak tumani', 'Shumanay tumani', 'Taxiatosh tumani', 'Taxtako‘pir tumani', 'To‘rtko‘l tumani', 'Xo‘jayli tumani'
  ] },
  { code: 'an', name: { uz: 'Andijon viloyati', ru: 'Андижанская область', en: 'Andijan Region' }, districts: [
    'Andijon shahri', 'Xonobod shahri', 'Andijon tumani', 'Asaka tumani', 'Baliqchi tumani', 'Bo‘z tumani', 'Buloqboshi tumani', 'Izboskan tumani', 'Jalaquduq tumani', 'Marhamat tumani', 'Oltinko‘l tumani', 'Paxtaobod tumani', 'Qo‘rg‘ontepa tumani', 'Shahrixon tumani', 'Ulug‘nor tumani', 'Xo‘jaobod tumani'
  ] },
  { code: 'bu', name: { uz: 'Buxoro viloyati', ru: 'Бухарская область', en: 'Bukhara Region' }, districts: [
    'Buxoro shahri', 'Kogon shahri', 'Buxoro tumani', 'G‘ijduvon tumani', 'Jondor tumani', 'Kogon tumani', 'Olot tumani', 'Peshku tumani', 'Qorako‘l tumani', 'Qorovulbozor tumani', 'Romitan tumani', 'Shofirkon tumani', 'Vobkent tumani'
  ] },
  { code: 'fa', name: { uz: 'Farg‘ona viloyati', ru: 'Ферганская область', en: 'Fergana Region' }, districts: [
    'Farg‘ona shahri', 'Marg‘ilon shahri', 'Qo‘qon shahri', 'Quvasoy shahri', 'Beshariq tumani', 'Bog‘dod tumani', 'Buvayda tumani', 'Dang‘ara tumani', 'Farg‘ona tumani', 'Furqat tumani', 'Oltiariq tumani', 'O‘zbekiston tumani', 'Qo‘shtepa tumani', 'Quva tumani', 'Rishton tumani', 'So‘x tumani', 'Toshloq tumani', 'Uchko‘prik tumani', 'Yozyovon tumani'
  ] },
  { code: 'ji', name: { uz: 'Jizzax viloyati', ru: 'Джизакская область', en: 'Jizzakh Region' }, districts: [
    'Jizzax shahri', 'Arnasoy tumani', 'Baxmal tumani', 'Do‘stlik tumani', 'Forish tumani', 'G‘allaorol tumani', 'Mirzacho‘l tumani', 'Paxtakor tumani', 'Sharof Rashidov tumani', 'Yangiobod tumani', 'Zafarobod tumani', 'Zarbdor tumani', 'Zomin tumani'
  ] },
  { code: 'ng', name: { uz: 'Namangan viloyati', ru: 'Наманганская область', en: 'Namangan Region' }, districts: [
    'Namangan shahri', 'Chortoq tumani', 'Chust tumani', 'Kosonsoy tumani', 'Mingbuloq tumani', 'Namangan tumani', 'Norin tumani', 'Pop tumani', 'To‘raqo‘rg‘on tumani', 'Uchqo‘rg‘on tumani', 'Uychi tumani', 'Yangiqo‘rg‘on tumani'
  ] },
  { code: 'nw', name: { uz: 'Navoiy viloyati', ru: 'Навоийская область', en: 'Navoiy Region' }, districts: [
    'Navoiy shahri', 'Zarafshon shahri', 'G‘ozg‘on shahri', 'Karmana tumani', 'Konimex tumani', 'Navbahor tumani', 'Nurota tumani', 'Qiziltepa tumani', 'Tomdi tumani', 'Uchquduq tumani', 'Xatirchi tumani'
  ] },
  { code: 'qa', name: { uz: 'Qashqadaryo viloyati', ru: 'Кашкадарьинская область', en: 'Kashkadarya Region' }, districts: [
    'Qarshi shahri', 'Shahrisabz shahri', 'Chiroqchi tumani', 'Dehqonobod tumani', 'G‘uzor tumani', 'Kasbi tumani', 'Kitob tumani', 'Koson tumani', 'Ko‘kdala tumani', 'Mirishkor tumani', 'Muborak tumani', 'Nishon tumani', 'Qamashi tumani', 'Qarshi tumani', 'Shahrisabz tumani', 'Yakkabog‘ tumani'
  ] },
  { code: 'sa', name: { uz: 'Samarqand viloyati', ru: 'Самаркандская область', en: 'Samarkand Region' }, districts: [
    'Samarqand shahri', 'Kattaqo‘rg‘on shahri', 'Bulung‘ur tumani', 'Ishtixon tumani', 'Jomboy tumani', 'Kattaqo‘rg‘on tumani', 'Narpay tumani', 'Nurobod tumani', 'Oqdaryo tumani', 'Pastdarg‘om tumani', 'Paxtachi tumani', 'Payariq tumani', 'Qo‘shrabot tumani', 'Samarqand tumani', 'Toyloq tumani', 'Urgut tumani'
  ] },
  { code: 'si', name: { uz: 'Sirdaryo viloyati', ru: 'Сырдарьинская область', en: 'Syrdarya Region' }, districts: [
    'Guliston shahri', 'Shirin shahri', 'Yangiyer shahri', 'Boyovut tumani', 'Guliston tumani', 'Mirzaobod tumani', 'Oqoltin tumani', 'Sardoba tumani', 'Sayxunobod tumani', 'Sirdaryo tumani', 'Xovos tumani'
  ] },
  { code: 'su', name: { uz: 'Surxondaryo viloyati', ru: 'Сурхандарьинская область', en: 'Surkhandarya Region' }, districts: [
    'Termiz shahri', 'Angor tumani', 'Bandixon tumani', 'Boysun tumani', 'Denov tumani', 'Jarqo‘rg‘on tumani', 'Muzrabot tumani', 'Oltinsoy tumani', 'Qiziriq tumani', 'Qumqo‘rg‘on tumani', 'Sariosiyo tumani', 'Sherobod tumani', 'Sho‘rchi tumani', 'Termiz tumani', 'Uzun tumani'
  ] },
  { code: 'to', name: { uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent Region' }, districts: [
    'Nurafshon shahri', 'Olmaliq shahri', 'Angren shahri', 'Bekobod shahri', 'Chirchiq shahri', 'Ohangaron shahri', 'Yangiyo‘l shahri', 'Bekobod tumani', 'Bo‘ka tumani', 'Bo‘stonliq tumani', 'Chinoz tumani', 'Ohangaron tumani', 'Oqqo‘rg‘on tumani', 'O‘rtachirchiq tumani', 'Parkent tumani', 'Piskent tumani', 'Qibray tumani', 'Quyichirchiq tumani', 'Toshkent tumani', 'Yangiyo‘l tumani', 'Yuqorichirchiq tumani', 'Zangiota tumani'
  ] },
  { code: 'tk', name: { uz: 'Toshkent shahri', ru: 'город Ташкент', en: 'Tashkent City' }, districts: [
    'Bektemir tumani', 'Chilonzor tumani', 'Mirobod tumani', 'Mirzo Ulug‘bek tumani', 'Olmazor tumani', 'Sergeli tumani', 'Shayxontohur tumani', 'Uchtepa tumani', 'Yakkasaroy tumani', 'Yangihayot tumani', 'Yashnobod tumani', 'Yunusobod tumani'
  ] },
  { code: 'xo', name: { uz: 'Xorazm viloyati', ru: 'Хорезмская область', en: 'Khorezm Region' }, districts: [
    'Urganch shahri', 'Xiva shahri', 'Bog‘ot tumani', 'Gurlan tumani', 'Hazorasp tumani', 'Qo‘shko‘pir tumani', 'Shovot tumani', 'Tuproqqal’a tumani', 'Urganch tumani', 'Xiva tumani', 'Xonqa tumani', 'Yangiariq tumani', 'Yangibozor tumani'
  ] }
]

export const regionByCode = (code: string | null | undefined) => REGIONS.find(r => r.code === code)
/** Whether a district belongs to the region (both as stored). */
export const isDistrictOf = (code: string | null | undefined, district: string | null | undefined) =>
  !!district && !!regionByCode(code)?.districts.includes(district)
