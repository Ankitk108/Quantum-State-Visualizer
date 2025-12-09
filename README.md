# Quantum State Visualizer ⚛️

![Project Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Language](https://img.shields.io/badge/Language-JavaScript-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)

A web-based interactive tool to visualize **Single Qubit Quantum States** on the Bloch Sphere. This project bridges the gap between abstract linear algebra and visual intuition, allowing users to apply quantum gates and observe state vector evolution in real-time.

**[🔴 Live Demo](https://ankitk108.github.io/Quantum-State-Visualizer/)**

---

## 📊 Features

-   **3D Bloch Sphere Visualization:** Interactive rendering of the qubit state vector $|\psi\rangle$.
-   **Gate Operations:** Apply standard quantum gates ($X, Y, Z, H, S, T$) and observe the rotation of the state vector.
-   **Real-time State Monitoring:**
    -   Displays the State Vector: $\alpha|0\rangle + \beta|1\rangle$
    -   Displays Probability Amplitudes: $|\alpha|^2$ vs $|\beta|^2$
-   **Complex Number Engine:** Custom JavaScript implementation for handling complex arithmetic and unitary matrix operations.

---

## 🧮 The Physics & Math

This project visualizes a single qubit state $|\psi\rangle$, which is a superposition of the basis states $|0\rangle$ and $|1\rangle$:

$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle$$

Where $\alpha$ and $\beta$ are complex numbers satisfying the normalization condition $|\alpha|^2 + |\beta|^2 = 1$.

### Bloch Sphere Representation
To visualize this 2D complex vector in 3D real space, we parametrize the state using angles $\theta$ (polar) and $\phi$ (azimuthal):

$$|\psi\rangle = \cos\left(\frac{\theta}{2}\right)|0\rangle + e^{i\phi}\sin\left(\frac{\theta}{2}\right)|1\rangle$$

The coordinates mapped on the sphere are calculated in `quantum.js` as:
-   $x = \sin\theta \cos\phi$
-   $y = \sin\theta \sin\phi$
-   $z = \cos\theta$

---

## 📂 Project Structure

The project is built with **Vanilla JavaScript** (no heavy frameworks), ensuring high performance and transparency.

| File | Description |
| :--- | :--- |
| **`index.html`** | The main entry point. Contains the DOM structure for the canvas and gate control buttons. |
| **`quantum.js`** | **The Engine.** Handles the physics logic, including the `Complex` number class, `Qubit` state management, and Gate matrix definitions. |
| **`ui.js`** | **The Controller.** Handles DOM events (button clicks), updates the probability bars, and communicates between the HTML and the Quantum engine. |
| **`main.js`** | **The Renderer.** Initializes the visualization loop (likely using Three.js or Plotly) and updates the graphical view of the Bloch sphere. |
| **`style.css`** | Defines the dark-mode aesthetic and responsive layout for the dashboard. |

---

## 🚀 Getting Started

Since this project uses vanilla web technologies, you do not need to install `node_modules` or build tools.

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/Ankitk108/Quantum-State-Visualizer.git](https://github.com/Ankitk108/Quantum-State-Visualizer.git)
    ```

2.  **Open the project:**
    Navigate to the folder and open `index.html` in any modern web browser.

    *Optional: For the best experience with loading textures or modules, use a lightweight local server:*
    ```bash
    # If you have Python installed
    python -m http.server 8000
    ```

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3 (Flexbox/Grid)
* **Logic:** JavaScript (ES6+)
* **Math:** Custom Linear Algebra implementation (Matrices & Complex Numbers)
* **Visualization:** (Three.js / Plotly.js / Canvas API)

---

## 🔮 Future Improvements

-   [ ] Add support for **Two Qubits** (Entanglement visualization).
-   [ ] Implement **Q-Sphere** visualization for multi-qubit states.
-   [ ] Add a circuit composer to drag-and-drop gates.

---

## 🤝 Contributing

Contributions are welcome! If you love Quantum Mechanics and Coding:
1.  Fork the Project.
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the Branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Created by [Ankitk108](https://github.com/Ankitk108)**
