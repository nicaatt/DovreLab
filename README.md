<div align="center">

# ⚡ SimuLab

### Brauzerdə elektron dövrə simulyatoru

**Dövrəni qur, kodu yaz, nəticəni o an gör.**
<br>
Real detal almadan, heç nə quraşdırmadan, birbaşa brauzerdə.

<br>

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![H2](https://img.shields.io/badge/H2-Database-1E88E5?style=for-the-badge&logo=databricks&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-Uno-00878F?style=for-the-badge&logo=arduino&logoColor=white)

[Xüsusiyyətlər](#-xüsusiyyətlər) •
[Ekran görüntüləri](#-ekran-görüntüləri) •
[Necə işə salmaq](#-necə-işə-salmaq) •
[Necə işləyir](#-necə-işləyir) •
[API](#-rest-api) •
[Yol xəritəsi](#-yol-xəritəsi) •
[Biznes model](BUSINESS_MODEL.md)

</div>

---

## 💡 Nə üçün SimuLab?

Elektronika öyrənməyin ən çətin tərəfi başlanğıcdır: Arduino, breadboard, rezistor və LED almaq lazımdır. Bir səhv qoşulma detalı yandıra bilər, nəticəni görmək üçün isə hər dəfə hər şeyi yenidən yığmaq lazımdır.

**SimuLab bu maneəni aradan qaldırır.** Tələbə, müəllim və ya həvəskar komponentləri ekranda yerləşdirir, kabellərlə birləşdirir, Arduino kodu (və ya blok proqram) yazır və **▶ Başlat** düyməsinə basır. LED yanır, mühərrik fırlanır, voltmetr gərginliyi göstərir. Səhv olanda isə heç nə xarab olmur, sadəcə xəbərdarlıq çıxır.

> [!TIP]
> Rezistorsuz qoşulan LED simulyasiyada "yanır" və səbəbi izah olunur. Real həyatda baha başa gələn səhvi burada pulsuz öyrənirsiniz.

---

## ✨ Xüsusiyyətlər

<table>
<tr>
<td width="50%" valign="top">

### 🧩 Vizual dövrə qurucusu
- Komponentləri soldan **sürükləyib atın**
- Pindən pinə klikləyərək **kabel çəkin**
- Komponent ayaqları breadboard-a **özü oturur**
- Zoom, sürüşdürmə, fırlatma, geri al / irəli

</td>
<td width="50%" valign="top">

### 🔬 Həqiqi elektrik hesablaması
- Gərginlik, cərəyan və güc **real fizika qanunları ilə**
- Pinin üzərinə gələndə **canlı gərginlik**
- Çox cərəyandan LED **yanır**, qısa qapanma xəbərdarlığı
- PWM ilə LED parlaqlığı dəyişir

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 💻 Arduino kodu
- Tanış Arduino C/C++ sintaksisi: `setup()` / `loop()`
- `digitalWrite`, `analogRead`, `analogWrite`, `delay`, `millis`, `tone`, `Serial`…
- Rəngli kod redaktoru və **Serial monitor**
- Kod brauzerdə işləyir, səhifə donmur

</td>
<td width="50%" valign="top">

### 🧱 Blok proqramlaşdırma
- Scratch üslubunda, **kod bilmədən** proqram
- Bloklar avtomatik **Arduino koduna çevrilir**
- Uşaqlar və yeni başlayanlar üçün ideal
- Bloklardan koda keçid tədris üçün əlverişlidir

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📈 Canlı qrafik
- İstənilən pin və ya komponent üçün
- Gərginlik (V) və cərəyan (mA) qrafiki
- Son 10 saniyəlik real vaxt tarixçəsi

</td>
<td width="50%" valign="top">

### 💾 Saxla və paylaş
- Layihələr serverdə saxlanılır
- **Bir linklə** paylaşın: `?p=abc123`
- Brauzerdə avtomatik ehtiyat nüsxə

</td>
</tr>
</table>

### 🔌 Komponent kitabxanası

| Kateqoriya | Komponentlər |
|:--|:--|
| **Platalar** | Arduino Uno · Breadboard |
| **Mənbələr** | Batareya (1.5 V – 12 V) |
| **Passiv** | Rezistor (10 Ω – 1 MΩ) · Potensiometr |
| **Giriş** | Düymə · Açar · İşıq sensoru (LDR) |
| **Çıxış** | LED (5 rəng) · Buzzer · DC mühərrik |
| **Ölçü** | Voltmetr |

### 📚 Hazır nümunələr

| Nümunə | Səviyyə | Nə öyrədir |
|:--|:--:|:--|
| Yanıb-sönən LED | 🟢 Başlanğıc | `digitalWrite`, `delay` |
| Düymə ilə LED | 🟢 Başlanğıc | `digitalRead`, pull-up rezistor |
| Batareya + LED | 🟢 Başlanğıc | Om qanunu, kodsuz dövrə |
| Açar ilə mühərrik | 🟢 Başlanğıc | Açıq və qapalı dövrə |
| Potensiometr ilə parlaqlıq | 🟡 Orta | `analogRead`, PWM, `map()` |
| Svetofor (breadboard) | 🟡 Orta | Breadboard, funksiyalar |
| Gecə lampası | 🟡 Orta | Sensor, gərginlik bölücü |
| Melodiya | 🟡 Orta | `tone()`, massivlər |

---

## 📸 Ekran görüntüləri

<div align="center">

**Arduino ilə yanıb-sönən LED, kod redaktoru və Serial monitor**

<img src="assets/blink-demo.png" alt="Yanıb-sönən LED nümunəsi" width="85%">

<br><br>

**Breadboard üzərində svetofor və blok proqramlaşdırma**

<img src="assets/breadboard-blocks.png" alt="Breadboard və bloklar" width="85%">

</div>

---

## 🚀 Necə işə salmaq

> [!IMPORTANT]
> Kompüterdə yalnız **Java 21** lazımdır. Maven ayrıca quraşdırmağa ehtiyac yoxdur, layihədə `mvnw` var.

### Variant 1: IntelliJ IDEA

1. `File → Open` ilə layihə qovluğunu açın
2. `src/main/java/az/dovrelab/DovreLabApplication.java` faylını tapın
3. Yaşıl **▶ Run** düyməsinə basın
4. Brauzerdə açın: **http://localhost:8080**

### Variant 2: Terminal

```bash
# Windows
mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

### Variant 3: Hazır JAR

```bash
./mvnw package
java -jar target/dovrelab-1.0.0.jar
```

---

## ⌨️ Qısayollar

| Düymə | Əməliyyat |
|:--:|:--|
| `Klik → Klik` | İki pini kabellə birləşdir |
| `R` | Seçilmiş komponenti fırlat |
| `Del` | Seçilmişi sil |
| `Ctrl + Z` / `Ctrl + Y` | Geri al / İrəli |
| `Ctrl + D` | Komponenti kopyala |
| `Ctrl + S` | Layihəni yadda saxla |
| `Esc` | Kabel çəkməni ləğv et |
| Mouse təkəri | Zoom (simulyasiyada potensiometri fırladır) |

---

## 🧠 Necə işləyir

```mermaid
flowchart LR
    subgraph Browser["🌐 Brauzer"]
        UI["İş sahəsi<br/>SVG"] --> NET["Netlist<br/>union-find"]
        CODE["Arduino kodu<br/>və ya bloklar"] --> TR["Transpiler<br/>C++ → JS"]
        TR --> RT["Arduino runtime<br/>pinlər, delay, Serial"]
        NET --> SOLVER["Dövrə həlledicisi<br/>Nodal analiz"]
        RT <--> SOLVER
        SOLVER --> VIS["Vizual nəticə<br/>LED, motor, qrafik"]
    end
    subgraph Server["☕ Spring Boot"]
        API["REST API"] --> DB[("H2<br/>verilənlər bazası")]
    end
    UI -- "Saxla / Paylaş" --> API
```

| Mərhələ | İzah |
|:--|:--|
| **1. Netlist** | Kabellər və breadboard-un daxili əlaqələri birləşdirilir, hansı pinlərin eyni nöqtədə olduğu müəyyən edilir |
| **2. Həll** | Hər kadrda (~60 dəfə/san) *Modified Nodal Analysis* ilə bütün nöqtələrin gərginliyi hesablanır |
| **3. Qeyri-xətti** | LED-lər diod modeli ilə iterativ hesablanır, PWM isə zaman dilimləri üzrə ortalanır |
| **4. Kod** | Arduino kodu JavaScript-ə çevrilir, `delay()` real vaxtla işləyir və səhifə donmur |

---

## 🔗 REST API

| Metod | Endpoint | Təsvir |
|:--:|:--|:--|
| `GET` | `/api/projects` | Son 50 layihənin siyahısı |
| `GET` | `/api/projects/{id}` | Layihəni yüklə |
| `POST` | `/api/projects` | Yeni layihə yarat `{ name, data }` |
| `PUT` | `/api/projects/{id}` | Layihəni yenilə |
| `DELETE` | `/api/projects/{id}` | Layihəni sil |

<details>
<summary><b>H2 konsoluna giriş</b></summary>

<br>

| Sahə | Dəyər |
|:--|:--|
| URL | http://localhost:8080/h2-console |
| JDBC URL | `jdbc:h2:file:./data/dovrelab` |
| İstifadəçi | `sa` |
| Şifrə | *(boş)* |

</details>

---

## 📁 Layihə strukturu

```
📦 SimuLab
 ┣ 📂 src/main/java/az/dovrelab
 ┃ ┣ 📜 DovreLabApplication.java    → Spring Boot giriş nöqtəsi
 ┃ ┣ 📂 project                     → Entity, Repository, Service, Controller
 ┃ ┗ 📂 common                      → Xəta idarəetməsi
 ┣ 📂 src/main/resources
 ┃ ┣ 📜 application.properties
 ┃ ┗ 📂 static
 ┃   ┣ 📜 index.html
 ┃   ┣ 📂 css/style.css
 ┃   ┗ 📂 js
 ┃     ┣ 📜 app.js          → İnterfeys və simulyasiya dövrü
 ┃     ┣ 📜 components.js   → Komponentlər: görünüş + elektrik modeli
 ┃     ┣ 📜 solver.js       → Dövrə həlledicisi
 ┃     ┣ 📜 arduino.js      → Arduino kodu → JS və runtime
 ┃     ┣ 📜 blocks.js       → Blok redaktoru
 ┃     ┣ 📜 editor.js       → Kod redaktoru
 ┃     ┣ 📜 graph.js        → Canlı qrafik
 ┃     ┗ 📜 examples.js     → Hazır nümunələr
 ┗ 📜 pom.xml
```

---

## 🗺️ Yol xəritəsi

- [x] Vizual dövrə redaktoru və breadboard
- [x] Real vaxt elektrik hesablaması
- [x] Arduino kodu və Serial monitor
- [x] Blok proqramlaşdırma
- [x] Layihələri saxlama və linklə paylaşma
- [ ] Yeni komponentlər: RGB LED, 7-seqment, servo, LCD 16×2, tranzistor, kondensator
- [ ] İstifadəçi hesabları və şəxsi layihə kitabxanası
- [ ] Müəllim paneli: tapşırıq vermək və yoxlamaq
- [ ] Addım-addım interaktiv dərslər
- [ ] İngilis və rus dili dəstəyi

---

## 🤝 Töhfə vermək

1. Repozitorini **fork** edin
2. Yeni branch yaradın: `git checkout -b feature/yeni-komponent`
3. Dəyişiklikləri commit edin: `git commit -m "Servo komponenti əlavə edildi"`
4. Branch-ı push edin: `git push origin feature/yeni-komponent`
5. **Pull Request** açın

> [!NOTE]
> Yeni komponent əlavə etmək üçün `components.js` faylında onun görünüşünü (`render`) və elektrik modelini (`stamp`) yazmaq kifayətdir.

---

<div align="center">

**SimuLab**, elektronikanı hər kəs üçün əlçatan etmək məqsədilə hazırlanıb.

⭐ Layihə xoşunuza gəldisə, ulduz verməyi unutmayın!

</div>
