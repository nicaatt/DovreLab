# DövrəLab — Elektron Simulyator

Brauzerdə real detallar olmadan elektron dövrələr qurub test etmək üçün interaktiv simulyator.

## İşə salmaq

**Tələb:** Java 21 (Maven IntelliJ-də daxildir).

### IntelliJ IDEA
1. `SpLab` qovluğunu açın (pom.xml avtomatik tanınacaq).
2. `src/main/java/az/dovrelab/DovreLabApplication.java` → ▶ Run.
3. Brauzerdə açın: http://localhost:8080

### Terminal (Maven quraşdırılıbsa)
```bash
mvn spring-boot:run
# və ya
mvn package && java -jar target/dovrelab-1.0.0.jar
```

## Xüsusiyyətlər
- **Sol panel:** Arduino Uno, Breadboard, LED, Rezistor, Batareya, Düymə, Açar, Potensiometr, İşıq sensoru (LDR), Buzzer, DC mühərrik, Voltmetr. Sürükləyin və ya klikləyin.
- **İş sahəsi:** pindən pinə klikləyərək kabel çəkin; komponentləri sürüşdürün; `R` fırladır, `Del` silir, `Ctrl+Z/Y` geri/irəli, `Ctrl+D` kopyalayır, mouse təkəri ilə zoom, boş yerdən sürüşdürmə.
- **Breadboard:** komponent ayaqları deşiklərə avtomatik oturur, daxili sütun/rels əlaqələri modelləşdirilib.
- **Real dövrə həlli:** Modified Nodal Analysis — gərginlik, cərəyan, güc; LED-lər çox cərəyandan yanır; qısa qapanma xəbərdarlığı; PWM orta qiyməti.
- **Kod:** Arduino C/C++ (`pinMode`, `digitalWrite/Read`, `analogRead/Write`, `delay`, `millis`, `tone`, `Serial` ...).
- **Bloklar:** Scratch üslubunda bloklar avtomatik Arduino koduna çevrilir.
- **Qrafik:** istənilən pin/komponentin gərginliyi və cərəyanı real vaxtda.
- **Nümunələr:** Blink, Düymə, Potensiometr (PWM), Batareya+LED, Svetofor, Gecə lampası, Melodiya, Mühərrik.
- **Yadda saxla / Linklə paylaş:** layihələr H2 bazasında (`./data`) saxlanılır, `?p=<id>` linki ilə paylaşılır.

## REST API
| Metod | URL | Təsvir |
|---|---|---|
| GET | `/api/projects` | Son layihələr |
| GET | `/api/projects/{id}` | Layihəni al |
| POST | `/api/projects` | Yeni layihə `{name, data}` |
| PUT | `/api/projects/{id}` | Yenilə |
| DELETE | `/api/projects/{id}` | Sil |

H2 konsolu: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:file:./data/dovrelab`, user `sa`).

## Struktur
```
src/main/java/az/dovrelab/        Spring Boot (Project entity, service, REST controller)
src/main/resources/static/
  index.html, css/style.css
  js/app.js         UI, iş sahəsi, simulyasiya dövrü
  js/components.js  komponentlər (görünüş + elektrik modeli)
  js/solver.js      dövrə həlledicisi
  js/arduino.js     Arduino kod → JS transpiler və runtime
  js/blocks.js      blok redaktoru
  js/examples.js    nümunələr
```
