<div align="center">

# 📊 SimuLab: Biznes Model

**Elektronika və Arduino tədrisi üçün brauzer əsaslı simulyasiya platforması**

![Stage](https://img.shields.io/badge/Mərhələ-MVP_hazırdır-4ade80?style=flat-square)
![Market](https://img.shields.io/badge/Bazar-EdTech_·_STEM-3b82f6?style=flat-square)
![Model](https://img.shields.io/badge/Model-Freemium_+_B2B-a855f7?style=flat-square)

</div>

---

## 📌 Mündəricat

1. [Qısa xülasə](#1-qısa-xülasə)
2. [Problem](#2-problem)
3. [Həll](#3-həll)
4. [Hədəf bazar](#4-hədəf-bazar)
5. [Business Model Canvas](#5-business-model-canvas)
6. [Gəlir modeli və qiymətlər](#6-gəlir-modeli-və-qiymətlər)
7. [Rəqabət təhlili](#7-rəqabət-təhlili)
8. [Bazara çıxış strategiyası](#8-bazara-çıxış-strategiyası)
9. [Maliyyə proqnozu](#9-maliyyə-proqnozu-3-il)
10. [Əsas göstəricilər (KPI)](#10-əsas-göstəricilər-kpi)
11. [SWOT təhlili](#11-swot-təhlili)
12. [Riskləri azaltmaq](#12-riskləri-azaltmaq)
13. [Yol xəritəsi](#13-yol-xəritəsi)

---

## 1. Qısa xülasə

**SimuLab** şagird, tələbə və həvəskarların real detal almadan, birbaşa brauzerdə elektron dövrə qurub Arduino proqramlaşdırmasını öyrəndiyi platformadır.

| | |
|:--|:--|
| 🎯 **Missiya** | Elektronika və proqramlaşdırmanı hər bir şagird üçün əlçatan, təhlükəsiz və pulsuz başlanğıclı etmək |
| 🔭 **Vizyon** | Regionda STEM tədrisinin standart rəqəmsal laboratoriyasına çevrilmək |
| 💰 **Model** | Fərdi istifadəçilər üçün **freemium**, məktəb və universitetlər üçün **illik lisenziya (B2B)** |
| 🌍 **Fərqi** | Azərbaycan dilində, yerli kurikuluma uyğun, kod + blok proqramlaşdırma bir yerdə |

---

## 2. Problem

| # | Problem | Kimə təsir edir |
|:--:|:--|:--|
| 1 | **Avadanlıq bahadır.** Bir Arduino dəsti təxminən 60–150 AZN-dir, 30 nəfərlik sinif üçün minlərlə manat lazımdır | Məktəblər, valideynlər |
| 2 | **Detallar xarab olur.** Səhv qoşulma LED-i, sensoru, hətta Arduino-nu yandırır | Şagirdlər, müəllimlər |
| 3 | **Laboratoriya hər yerdə yoxdur.** Xüsusilə regionlarda STEM otağı və təchizat çatışmır | Region məktəbləri |
| 4 | **Dil maneəsi.** Mövcud simulyatorlar (Tinkercad, Wokwi) ingilis dilindədir | Yeni başlayanlar, uşaqlar |
| 5 | **Müəllimin nəzarəti çətindir.** 30 şagirdin dövrəsini tək-tək yoxlamaq mümkün deyil | Müəllimlər |

---

## 3. Həll

SimuLab bütün laboratoriyanı **brauzerə** köçürür:

- ✅ **Sıfır xərc ilə başlanğıc:** detal almaq lazım deyil, istənilən kompüterdə işləyir
- ✅ **Təhlükəsiz səhv:** LED "yanır", səbəbi izah olunur, heç nə xarab olmur
- ✅ **Həqiqi fizika:** gərginlik, cərəyan və güc real qanunlarla hesablanır
- ✅ **İki səviyyəli proqramlaşdırma:** uşaqlar üçün bloklar, böyüklər üçün Arduino C++
- ✅ **Paylaşma:** layihə bir linklə müəllimə göndərilir
- 🔜 **Müəllim paneli:** tapşırıq vermək, nəticələri görmək, avtomatik qiymətləndirmə

---

## 4. Hədəf bazar

### Müştəri seqmentləri

| Seqment | Təsvir | Ödəyən tərəf | Prioritet |
|:--|:--|:--|:--:|
| 🏫 **Ümumtəhsil məktəbləri** | 5–11-ci sinif informatika, fizika, texnologiya dərsləri | Məktəb / Təhsil idarəsi | ⭐⭐⭐ |
| 🤖 **STEM və robototexnika mərkəzləri** | Özəl kurslar, dərnəklər | Mərkəz | ⭐⭐⭐ |
| 🎓 **Universitetlər və kolleclər** | Elektronika, avtomatika, IoT fənləri | Universitet | ⭐⭐ |
| 👩‍💻 **Fərdi istifadəçilər** | Tələbələr, həvəskarlar, valideynlər | İstifadəçi | ⭐⭐ |
| 🛒 **Elektronika mağazaları** | Dəst satışı üçün "əvvəlcə simulyasiyada sına" | Tərəfdaş (komissiya) | ⭐ |

### Bazar həcmi (Azərbaycan, təxmini)

```mermaid
flowchart LR
    TAM["🌍 TAM<br/>Bütün şagird və tələbələr<br/>~1.8 mln nəfər"] --> SAM["🎯 SAM<br/>STEM / informatika dərsi keçənlər<br/>~600 min nəfər"]
    SAM --> SOM["✅ SOM: 3 ilə hədəf<br/>200 məktəb + 4 000 Pro istifadəçi<br/>~65 min aktiv istifadəçi"]
```

> [!NOTE]
> Rəqəmlər ilkin təxminlərdir. Dəqiq hesablama üçün Dövlət Statistika Komitəsinin və Elm və Təhsil Nazirliyinin rəsmi məlumatlarından istifadə edilməlidir. Növbəti mərhələdə platforma Gürcüstan, Qazaxıstan, Özbəkistan və Türkiyə bazarlarına uyğunlaşdırıla bilər.

---

## 5. Business Model Canvas

<table>
<tr>
<td width="20%" valign="top" rowspan="2">

#### 🤝 Əsas tərəfdaşlar
- Elm və Təhsil Nazirliyi, rayon təhsil idarələri
- STEM / robototexnika mərkəzləri
- Universitetlərin mühəndislik fakültələri
- Elektronika mağazaları (dəstlər)
- Hosting / bulud provayderi

</td>
<td width="20%" valign="top">

#### ⚙️ Əsas fəaliyyətlər
- Platformanın inkişafı
- Yeni komponentlər
- Dərs və kurs məzmunu
- Müəllim təlimləri
- B2B satış

</td>
<td width="20%" valign="top" rowspan="2">

#### 🎁 Dəyər təklifi
- Detal almadan elektronika öyrənmək
- Təhlükəsiz səhv etmək imkanı
- Azərbaycan dilində interfeys və dərslər
- Blok + Arduino kodu bir yerdə
- Müəllim üçün nəzarət və qiymətləndirmə
- Hər kompüterdə işləyir, quraşdırma tələb etmir

</td>
<td width="20%" valign="top">

#### 💬 Müştəri münasibətləri
- Pulsuz plan ilə özünə xidmət
- Məktəblərə şəxsi menecer
- Müəllim icması və vebinarlar
- Sertifikat və müsabiqələr

</td>
<td width="20%" valign="top" rowspan="2">

#### 👥 Müştəri seqmentləri
- Ümumtəhsil məktəbləri
- STEM mərkəzləri
- Universitet və kolleclər
- Tələbə və həvəskarlar
- Elektronika mağazaları

</td>
</tr>
<tr>
<td valign="top">

#### 🧱 Əsas resurslar
- Simulyasiya mühərriki
- Proqramçı komandası
- Tədris məzmunu
- Brend və icma

</td>
<td valign="top">

#### 📣 Kanallar
- Veb sayt, SEO
- Instagram, TikTok, YouTube
- Məktəblərə birbaşa satış
- Təhsil sərgiləri, hakatonlar

</td>
</tr>
<tr>
<td colspan="2" valign="top">

#### 💸 Xərc strukturu
- Komanda maaşları (~60%)
- Marketinq və satış (~20%)
- Server və infrastruktur (~5%)
- Məzmun hazırlığı və təlimlər (~10%)
- Hüquqi və digər xərclər (~5%)

</td>
<td colspan="3" valign="top">

#### 💰 Gəlir axınları
- **Pro abunə:** fərdi istifadəçilər, aylıq / illik
- **Məktəb lisenziyası:** illik, şagird sayına görə
- **Universitet lisenziyası:** fərdi müqavilə
- **Sertifikatlı kurslar:** birdəfəlik ödəniş
- **Tərəfdaş komissiyası:** dəst satışından 10–15%

</td>
</tr>
</table>

---

## 6. Gəlir modeli və qiymətlər

### Qiymət planları

| | 🆓 **Pulsuz** | ⚡ **Pro** | 🏫 **Məktəb** | 🎓 **Universitet** |
|:--|:--:|:--:|:--:|:--:|
| **Qiymət** | 0 AZN | **7.99 AZN/ay**<br><sub>və ya 69 AZN/il</sub> | **990 AZN/il**<br><sub>300 şagirdə qədər</sub> | **Fərdi**<br><sub>1 500 – 5 000 AZN/il</sub> |
| Bütün əsas komponentlər | ✅ | ✅ | ✅ | ✅ |
| Kod + blok proqramlaşdırma | ✅ | ✅ | ✅ | ✅ |
| Saxlanılan layihə | 5 | Limitsiz | Limitsiz | Limitsiz |
| Genişləndirilmiş komponentlər (LCD, servo, sensorlar) | ❌ | ✅ | ✅ | ✅ |
| Qrafik və məlumatın ixracı | ❌ | ✅ | ✅ | ✅ |
| Müəllim paneli və siniflər | ❌ | ❌ | ✅ | ✅ |
| Tapşırıq və avtomatik qiymətləndirmə | ❌ | ❌ | ✅ | ✅ |
| Müəllim təlimi | ❌ | ❌ | 1 dəfə | Limitsiz |
| Dəstək | İcma | E-poçt | Şəxsi menecer | SLA |

### Əlavə gəlir mənbələri

| Mənbə | Qiymət | İzah |
|:--|:--|:--|
| 📜 Sertifikatlı kurslar | 29 – 49 AZN | "Arduino-ya giriş", "IoT əsasları" və s. |
| 🛒 Tərəfdaş dəstləri | 10–15% komissiya | Simulyasiyada qurulan layihənin real dəsti mağazadan alınır |
| 🏆 Müsabiqə sponsorluğu | Müqavilə ilə | Şirkətlərin dəstəyi ilə məktəblərarası yarışlar |

### 3-cü il üçün gözlənilən gəlir bölgüsü

```mermaid
pie showData
    title 3-cü il gəlir strukturu (AZN)
    "Sertifikatlı kurslar" : 280000
    "Pro abunə" : 276000
    "Məktəb lisenziyaları" : 198000
    "Tərəfdaş komissiyası" : 40000
    "Universitetlər" : 28000
```

---

## 7. Rəqabət təhlili

| Meyar | **SimuLab** | Tinkercad Circuits | Wokwi | Falstad | Proteus |
|:--|:--:|:--:|:--:|:--:|:--:|
| Brauzerdə işləyir | ✅ | ✅ | ✅ | ✅ | ❌ |
| Azərbaycan dili | ✅ | ❌ | ❌ | ❌ | ❌ |
| Arduino kodu | ✅ | ✅ | ✅ | ❌ | ✅ |
| Blok proqramlaşdırma | ✅ | ✅ | ❌ | ❌ | ❌ |
| Real vaxt gərginlik qrafiki | ✅ | ⚠️ | ⚠️ | ✅ | ✅ |
| Yerli kurikuluma uyğun dərslər | ✅ | ❌ | ❌ | ❌ | ❌ |
| Müəllim paneli | 🔜 | ✅ | ⚠️ | ❌ | ❌ |
| Qiymət | Freemium | Pulsuz | Freemium | Pulsuz | Baha |

> [!IMPORTANT]
> **Əsas üstünlüyümüz:** yerli dil, yerli kurikulum və yerli tərəfdaşlıq. Beynəlxalq rəqiblər texniki cəhətdən güclüdür, amma Azərbaycan məktəbinin ehtiyaclarına uyğunlaşdırılmayıb. Müəllimə öz dilində dərs planı, tapşırıq və dəstək verən platforma yoxdur.

---

## 8. Bazara çıxış strategiyası

```mermaid
flowchart LR
    A["🧪 Mərhələ 1<br/>Pilot<br/>0–6 ay"] --> B["📈 Mərhələ 2<br/>Böyümə<br/>6–18 ay"]
    B --> C["🚀 Mərhələ 3<br/>Miqyaslama<br/>18–36 ay"]
```

| Mərhələ | Fəaliyyətlər | Hədəf |
|:--|:--|:--|
| **🧪 Pilot** | 5–10 məktəbdə pulsuz pilot, müəllimlərdən rəy toplamaq, universitet klubları ilə əməkdaşlıq | 10 məktəb, 1 000 istifadəçi |
| **📈 Böyümə** | Pro planı və kursları satışa çıxarmaq, sosial media kampaniyaları, məktəblərarası "SimuLab Challenge" müsabiqəsi | 60 məktəb, 1 500 Pro istifadəçi |
| **🚀 Miqyaslama** | Təhsil idarələri ilə toplu müqavilələr, ingilis və rus dili, qonşu ölkələrə çıxış | 200 məktəb, 4 000 Pro istifadəçi |

### Marketinq kanalları

| Kanal | Taktika |
|:--|:--|
| 🎥 **TikTok / Instagram Reels** | "30 saniyəyə Arduino layihəsi" formatında qısa videolar |
| ▶️ **YouTube** | Azərbaycan dilində pulsuz dərs seriyası |
| 🏫 **Birbaşa satış** | Məktəb direktorlarına və informatika müəllimlərinə təqdimatlar |
| 🏆 **Müsabiqələr** | Qaliblərə real Arduino dəstləri (tərəfdaş mağazaların dəstəyi ilə) |
| 🔗 **Viral paylaşma** | Hər paylaşılan layihə linki platformanın reklamıdır |

---

## 9. Maliyyə proqnozu (3 il)

> [!WARNING]
> Aşağıdakı rəqəmlər **fərziyyələrə əsaslanan ilkin proqnozdur** və pilot mərhələnin real nəticələrinə görə yenilənməlidir.

### Gəlir

| Gəlir mənbəyi | 1-ci il | 2-ci il | 3-cü il |
|:--|--:|--:|--:|
| Pro abunə *(69 AZN/il)* | 300 → **20 700** | 1 500 → **103 500** | 4 000 → **276 000** |
| Məktəb lisenziyası *(990 AZN)* | 10 → **9 900** | 60 → **59 400** | 200 → **198 000** |
| Universitet lisenziyası | – | 3 → **9 000** | 8 → **28 000** |
| Sertifikatlı kurslar | 500 → **14 500** | 3 000 → **105 000** | 8 000 → **280 000** |
| Tərəfdaş komissiyası | **3 000** | **15 000** | **40 000** |
| **Cəmi gəlir** | **48 100 AZN** | **291 900 AZN** | **822 000 AZN** |

### Xərclər

| Xərc maddəsi | 1-ci il | 2-ci il | 3-cü il |
|:--|--:|--:|--:|
| Komanda | 36 000 | 120 000 | 300 000 |
| Marketinq | 6 000 | 40 000 | 100 000 |
| Satış və təlimlər | – | 20 000 | 60 000 |
| Server və infrastruktur | 2 400 | 9 600 | 24 000 |
| Digər (hüquqi, ofis, məzmun) | 3 600 | 10 400 | 36 000 |
| **Cəmi xərc** | **48 000 AZN** | **200 000 AZN** | **520 000 AZN** |

### Nəticə

| | 1-ci il | 2-ci il | 3-cü il |
|:--|--:|--:|--:|
| **Xalis nəticə** | ≈ 0 *(başabaş)* | **+91 900 AZN** | **+302 000 AZN** |
| **Mənfəət marjası** | 0% | 31% | 37% |

### Başlanğıc investisiya ehtiyacı

İlk 12 ay üçün **~50 000 AZN** (qrant, akselerator və ya mələk investor):

| İstiqamət | Pay |
|:--|:--:|
| 👨‍💻 Məhsulun inkişafı: müəllim paneli, yeni komponentlər | 50% |
| 📣 Marketinq və pilot proqram | 25% |
| 📚 Tədris məzmunu və kurslar | 15% |
| 🧾 Hüquqi qeydiyyat və digər | 10% |

> [!TIP]
> Uyğun maliyyə mənbələri: **İnnovasiya və Rəqəmsal İnkişaf Agentliyi** qrantları, **KOBİA** dəstək proqramları, universitet inkubatorları və beynəlxalq EdTech akseleratorları.

---

## 10. Əsas göstəricilər (KPI)

| Göstərici | İzah | 1-ci il hədəfi |
|:--|:--|:--:|
| **MAU** | Aylıq aktiv istifadəçi | 5 000 |
| **Pulsuz → Pro konversiyası** | Ödənişli plana keçənlərin payı | 3–5% |
| **Məktəb saxlama dərəcəsi** | Lisenziyanı yeniləyən məktəblərin payı | > 80% |
| **CAC** | Bir müştəri cəlb etməyin xərci | < 15 AZN (Pro) |
| **LTV** | Bir müştərinin ömürlük dəyəri | > 120 AZN (Pro) |
| **LTV / CAC** | Səmərəlilik nisbəti | > 3 |
| **Yaradılan layihə sayı** | Platformanın faktiki istifadəsi | 20 000 |

---

## 11. SWOT təhlili

<table>
<tr>
<td width="50%" valign="top">

### 💪 Güclü tərəflər
- İşlək MVP artıq hazırdır
- Həqiqi fizika əsaslı simulyasiya
- Azərbaycan dilində ilk belə platforma
- Blok + kod bir yerdə
- Aşağı infrastruktur xərci, hesablama brauzerdə aparılır

</td>
<td width="50%" valign="top">

### ⚠️ Zəif tərəflər
- Kiçik komanda
- Komponent sayı hələ məhduddur
- Brend tanınmır
- Müəllim paneli hələ hazır deyil

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌱 İmkanlar
- Dövlətin STEM və rəqəmsal təhsilə dəstəyi
- Regionlarda laboratoriya çatışmazlığı
- Uzaqdan təhsilə artan maraq
- Qonşu ölkələrdə oxşar dil və bazar ehtiyacı
- Robototexnika müsabiqələrinin populyarlığı

</td>
<td width="50%" valign="top">

### 🔥 Təhdidlər
- Pulsuz beynəlxalq rəqiblər (Tinkercad)
- Dövlət satınalmalarının uzun prosesi
- Məktəblərdə zəif internet və köhnə kompüterlər
- Rəqiblərin yerli dil dəstəyi əlavə etməsi

</td>
</tr>
</table>

---

## 12. Riskləri azaltmaq

| Risk | Ehtimal | Təsir | Tədbir |
|:--|:--:|:--:|:--|
| Məktəblər ödəniş etmək istəmir | 🟡 Orta | 🔴 Yüksək | Pulsuz pilot və nəticələrin sübutu, sponsor dəstəyi |
| Tinkercad pulsuz qalır | 🔴 Yüksək | 🟡 Orta | Yerli dil, kurikulum və müəllim dəstəyi ilə fərqlənmək |
| Zəif internet | 🟡 Orta | 🟡 Orta | Yüngül interfeys, gələcəkdə oflayn rejim (PWA) |
| Satış dövrü uzundur | 🔴 Yüksək | 🟡 Orta | Paralel olaraq B2C və özəl STEM mərkəzlərinə fokus |
| Komanda resursu az | 🟡 Orta | 🔴 Yüksək | Universitetlərlə təcrübə proqramı, mərhələli işə qəbul |

---

## 13. Yol xəritəsi

```mermaid
flowchart TD
    Q1["<b>Q1</b><br/>✅ MVP hazırdır<br/>Pilot məktəblər"] --> Q2["<b>Q2</b><br/>Yeni komponentlər<br/>İstifadəçi hesabları"]
    Q2 --> Q3["<b>Q3</b><br/>Müəllim paneli<br/>Pro planın satışı"]
    Q3 --> Q4["<b>Q4</b><br/>Sertifikatlı kurslar<br/>SimuLab Challenge"]
    Q4 --> Y2["<b>2-ci il</b><br/>Toplu məktəb müqavilələri<br/>İngilis və rus dili"]
    Y2 --> Y3["<b>3-cü il</b><br/>Regional bazarlar<br/>Mobil / PWA versiya"]
```

---

<div align="center">

### ⚡ SimuLab: Elektronikanı ekranda öyrən, real həyatda tətbiq et.

</div>
