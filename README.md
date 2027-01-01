<div align="center">

# ⚡ SimuLab

### Electronic circuit simulator in the browser

**Build the circuit, write the code, see the result instantly.**
<br>
No hardware to buy, nothing to install — right in your browser.

<br>

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![H2](https://img.shields.io/badge/H2-Database-1E88E5?style=for-the-badge&logo=databricks&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-Uno-00878F?style=for-the-badge&logo=arduino&logoColor=white)

[Features](#-features) •
[Screenshots](#-screenshots) •
[Website](https://dovrelab.vercel.app/) •
[Getting Started](#-getting-started) •
[How It Works](#-how-it-works) •
[API](#-rest-api) •
[Roadmap](#-roadmap) •
[Business Model](BUSINESS_MODEL.md)

</div>

---

## 💡 Why SimuLab?

The hardest part of learning electronics is getting started: you have to buy an Arduino, breadboard, resistors, and LEDs. One wrong connection can burn out a component, and testing a different setup means rewiring everything from scratch.

**SimuLab removes that barrier.** Students, teachers, or hobbyists place components on the screen, connect them with wires, write Arduino code (or a block-based program), and press **▶ Run**. LEDs light up, motors spin, and voltmeters display voltage. When something goes wrong, nothing breaks — a warning simply pops up.

> [!TIP]
> An LED wired without a resistor "burns out" in the simulation and explains why. Mistakes that are costly in real life are free to learn from here.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧩 Visual circuit builder
- **Drag and drop** components from the left panel
- **Draw wires** by clicking from pin to pin
- Component leads **snap automatically** onto the breadboard
- Zoom, pan, rotate, undo / redo

</td>
<td width="50%" valign="top">

### 🔬 Real electrical simulation
- Voltage, current, and power calculated with **real physics laws**
- **Live voltage** readout on pin hover
- Overcurrent **burns out** LEDs, with short-circuit warnings
- LED brightness changes with PWM

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 💻 Arduino code
- Familiar Arduino C/C++ syntax: `setup()` / `loop()`
- `digitalWrite`, `analogRead`, `analogWrite`, `delay`, `millis`, `tone`, `Serial`…
- Syntax-highlighted code editor and **Serial monitor**
- Runs directly in the browser without freezing the page

</td>
<td width="50%" valign="top">

### 🧱 Block programming
- Scratch-style programming **with no coding required**
- Blocks automatically **convert to Arduino code**
- Ideal for kids and beginners
- Smooth transition from blocks to code for teaching

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📈 Live graph
- Available for any pin or component
- Voltage (V) and current (mA) plotting
- Real-time history of the last 10 seconds

</td>
<td width="50%" valign="top">

### 💾 Save & share
- Projects are saved on the server
- Share with **a single link**: `?p=abc123`
- Automatic backup in the browser

</td>
</tr>
</table>

### 🔌 Component library

| Category | Components |
|:--|:--|
| **Boards** | Arduino Uno · Breadboard |
| **Sources** | Battery (1.5 V – 12 V) |
| **Passive** | Resistor (10 Ω – 1 MΩ) · Potentiometer |
| **Input** | Push Button · Switch · Light Sensor (LDR) |
| **Output** | LED (5 colors) · Buzzer · DC Motor |
| **Measurement** | Voltmeter |

### 📚 Built-in examples

| Example | Level | What it teaches |
|:--|:--:|:--|
| Blinking LED | 🟢 Beginner | `digitalWrite`, `delay` |
| LED with Button | 🟢 Beginner | `digitalRead`, pull-up resistor |
| Battery + LED | 🟢 Beginner | Ohm's law, codeless circuit |
| Motor with Switch | 🟢 Beginner | Open and closed circuits |
| Brightness with Potentiometer | 🟡 Intermediate | `analogRead`, PWM, `map()` |
| Traffic Light (breadboard) | 🟡 Intermediate | Breadboard, functions |
| Night Lamp | 🟡 Intermediate | Sensor, voltage divider |
| Melody | 🟡 Intermediate | `tone()`, arrays |

---

## 📸 Screenshots

<div align="center">

**Blinking LED with Arduino, code editor, and Serial monitor**

<img src="assets/blink-demo.png" alt="Blinking LED example" width="85%">

<br><br>

**Traffic light on a breadboard and block programming**

<img src="assets/breadboard-blocks.png" alt="Breadboard and blocks" width="85%">

</div>

---

## 🚀 Getting Started

> [!IMPORTANT]
> You only need **Java 21** on your machine. There is no need to install Maven separately — the project includes `mvnw`.

### Option 1: IntelliJ IDEA

1. Open the project folder via `File → Open`
2. Locate `src/main/java/az/dovrelab/DovreLabApplication.java`
3. Click the green **▶ Run** button
4. Open in your browser: **http://localhost:8080**

### Option 2: Terminal

```bash
# Windows
mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

### Option 3: Packaged JAR

```bash
./mvnw package
java -jar target/dovrelab-1.0.0.jar
```

---

## ⌨️ Shortcuts

| Key | Action |
|:--:|:--|
| `Click → Click` | Connect two pins with a wire |
| `R` | Rotate selected component |
| `Del` | Delete selection |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo |
| `Ctrl + D` | Duplicate component |
| `Ctrl + S` | Save project |
| `Esc` | Cancel wiring |
| Mouse wheel | Zoom (turns potentiometer during simulation) |

---

## 🧠 How It Works

```mermaid
flowchart LR
    subgraph Browser["🌐 Browser"]
        UI["Workspace<br/>SVG"] --> NET["Netlist<br/>union-find"]
        CODE["Arduino code<br/>or blocks"] --> TR["Transpiler<br/>C++ → JS"]
        TR --> RT["Arduino runtime<br/>pins, delay, Serial"]
        NET --> SOLVER["Circuit solver<br/>Nodal analysis"]
        RT <--> SOLVER
        SOLVER --> VIS["Visual output<br/>LED, motor, graph"]
    end
    subgraph Server["☕ Spring Boot"]
        API["REST API"] --> DB[("H2<br/>database")]
    end
    UI -- "Save / Share" --> API
```

| Stage | Description |
|:--|:--|
| **1. Netlist** | Wires and internal breadboard connections are merged to determine which pins share the same node |
| **2. Solve** | Every frame (~60 times/sec), all node voltages are computed using *Modified Nodal Analysis* |
| **3. Non-linear** | LEDs are solved iteratively with a diode model, while PWM is averaged over time slices |
| **4. Code** | Arduino code is transpiled to JavaScript, with `delay()` running in real time so the page never freezes |

---

## 🔗 REST API

| Method | Endpoint | Description |
|:--:|:--|:--|
| `GET` | `/api/projects` | List the latest 50 projects |
| `GET` | `/api/projects/{id}` | Load a project |
| `POST` | `/api/projects` | Create a new project `{ name, data }` |
| `PUT` | `/api/projects/{id}` | Update a project |
| `DELETE` | `/api/projects/{id}` | Delete a project |

<details>
<summary><b>H2 Console Access</b></summary>

<br>

| Field | Value |
|:--|:--|
| URL | http://localhost:8080/h2-console |
| JDBC URL | `jdbc:h2:file:./data/dovrelab` |
| Username | `sa` |
| Password | *(empty)* |

</details>

---

## 📁 Project Structure

```
📦 SimuLab
 ┣ 📂 src/main/java/az/dovrelab
 ┃ ┣ 📜 DovreLabApplication.java    → Spring Boot entry point
 ┃ ┣ 📂 project                     → Entity, Repository, Service, Controller
 ┃ ┗ 📂 common                      → Error handling
 ┣ 📂 src/main/resources
 ┃ ┣ 📜 application.properties
 ┃ ┗ 📂 static
 ┃   ┣ 📜 index.html
 ┃   ┣ 📂 css/style.css
 ┃   ┗ 📂 js
 ┃     ┣ 📜 app.js          → UI and simulation loop
 ┃     ┣ 📜 components.js   → Components: visuals + electrical model
 ┃     ┣ 📜 solver.js       → Circuit solver
 ┃     ┣ 📜 arduino.js      → Arduino code → JS transpiler and runtime
 ┃     ┣ 📜 blocks.js       → Block editor
 ┃     ┣ 📜 editor.js       → Code editor
 ┃     ┣ 📜 graph.js        → Live graph
 ┃     ┗ 📜 examples.js     → Built-in examples
 ┗ 📜 pom.xml
```

---

## 🗺️ Roadmap

- [x] Visual circuit editor and breadboard
- [x] Real-time electrical simulation
- [x] Arduino code and Serial monitor
- [x] Block programming
- [x] Save projects and share via link
- [ ] New components: RGB LED, 7-segment display, servo, 16×2 LCD, transistor, capacitor
- [ ] User accounts and personal project library
- [ ] Teacher dashboard: assign and review tasks
- [ ] Step-by-step interactive lessons
- [ ] English and Russian language support

---

## 🤝 Contributing

1. **Fork** the repository
2. Create a new branch: `git checkout -b feature/new-component`
3. Commit your changes: `git commit -m "Add servo component"`
4. Push the branch: `git push origin feature/new-component`
5. Open a **Pull Request**

> [!NOTE]
> To add a new component, simply implement its visual appearance (`render`) and electrical model (`stamp`) in `components.js`.

---

<div align="center">

**SimuLab** was built to make electronics accessible to everyone.

⭐ If you like this project, don't forget to give it a star!

</div>
