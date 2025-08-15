/**
 * User Interface Controller for Quantum Visualization
 */

class UIController {
    constructor(quantumState, visualization) {
        this.quantumState = quantumState;
        this.visualization = visualization;
        this.initializeElements();
        this.bindEvents();
        this.updateAllDisplays();
    }

    initializeElements() {
        // Matrix input elements
        this.matrixInputs = {
            rho00: document.getElementById('rho00'),
            rho01: document.getElementById('rho01'),
            rho10: document.getElementById('rho10'),
            rho11: document.getElementById('rho11')
        };

        // Control elements
        this.puritySlider = document.getElementById('puritySlider');
        this.purityValue = document.getElementById('purityValue');
        this.thetaDisplay = document.getElementById('thetaDisplay');
        this.phiDisplay = document.getElementById('phiDisplay');

        // Button elements
        this.updateFromMatrixBtn = document.getElementById('updateFromMatrix');
        this.presetButtons = document.querySelectorAll('.preset-btn');
        this.applyNoiseBtn = document.getElementById('applyNoise');
        this.exportMatrixBtn = document.getElementById('exportMatrix');
        this.exportImageBtn = document.getElementById('exportImage');
        this.exportLatexBtn = document.getElementById('exportLatex');
        this.exportCSVBtn = document.getElementById('exportCSV');
        this.exportTextBtn = document.getElementById('exportText');

        // Noise control elements
        this.noiseType = document.getElementById('noiseType');
        this.noiseProbability = document.getElementById('noiseProbability');
        this.noiseValue = document.getElementById('noiseValue');

        // Display elements
        this.displayElements = {
            rx: document.getElementById('rx'),
            ry: document.getElementById('ry'),
            rz: document.getElementById('rz'),
            rmagnitude: document.getElementById('rmagnitude'),
            purityDisplay: document.getElementById('purityDisplay'),
            entropy: document.getElementById('entropy'),
            trace: document.getElementById('trace'),
            eigenvalue1: document.getElementById('eigenvalue1'),
            eigenvalue2: document.getElementById('eigenvalue2')
        };

        // Matrix display elements
        this.matrixDisplay = {
            rho00: document.getElementById('display-rho00'),
            rho01: document.getElementById('display-rho01'),
            rho10: document.getElementById('display-rho10'),
            rho11: document.getElementById('display-rho11')
        };

        this.matrixError = document.getElementById('matrixError');
    }

    bindEvents() {
        // Matrix input update
        this.updateFromMatrixBtn.addEventListener('click', () => {
            this.updateFromMatrixInput();
        });

        // Purity slider
        this.puritySlider.addEventListener('input', (e) => {
            const r = parseFloat(e.target.value);
            this.purityValue.textContent = r.toFixed(2);
            this.updateStateFromBlochCoordinates(r);
        });

        // Preset state buttons
        this.presetButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const stateName = e.target.dataset.state;
                this.loadPresetState(stateName);
                this.addPulseAnimation(e.target);
            });
        });

        // Noise controls
        this.noiseProbability.addEventListener('input', (e) => {
            this.noiseValue.textContent = parseFloat(e.target.value).toFixed(2);
        });

        this.applyNoiseBtn.addEventListener('click', () => {
            this.applyNoise();
        });

        // Export buttons
        this.exportMatrixBtn.addEventListener('click', () => {
            this.exportDensityMatrix();
        });

        this.exportImageBtn.addEventListener('click', () => {
            this.exportImage();
        });

        this.exportLatexBtn.addEventListener('click', () => {
            this.exportDensityMatrixLatex();
        });

        this.exportCSVBtn.addEventListener('click', () => {
            this.exportDensityMatrixCSV();
        });

        this.exportTextBtn.addEventListener('click', () => {
            this.exportTextReport();
        });

        // Matrix input validation on enter
        Object.values(this.matrixInputs).forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.updateFromMatrixInput();
                }
            });
        });
    }

    updateFromMatrixInput() {
        try {
            // Parse matrix entries
            const rho00 = Complex.parse(this.matrixInputs.rho00.value || '1');
            const rho01 = Complex.parse(this.matrixInputs.rho01.value || '0');
            const rho10 = Complex.parse(this.matrixInputs.rho10.value || '0');
            const rho11 = Complex.parse(this.matrixInputs.rho11.value || '0');

            const densityMatrix = [
                [rho00, rho01],
                [rho10, rho11]
            ];

            this.hideError();

            // Validate density matrix
            const errors = this.quantumState.validateDensityMatrix(densityMatrix);
            
            if (errors.length > 0) {
                this.showError(errors.join('; '));
                return;
            }

            // Update state
            this.quantumState.updateState(densityMatrix);
            this.hideError();
            this.updateAllDisplays();
            this.visualization.updateVisualization();

        } catch (error) {
            this.showError('Invalid complex number format');
        }
    }

    updateStateFromBlochCoordinates(r) {
        const currentBloch = this.quantumState.blochVector;
        const spherical = this.quantumState.blochToSpherical(currentBloch.x, currentBloch.y, currentBloch.z);
        
        const newBloch = this.quantumState.sphericalToBloch(spherical.theta, spherical.phi, r);
        const densityMatrix = this.quantumState.blochToDensityMatrix(newBloch);
        
        this.quantumState.updateState(densityMatrix);
        this.updateAllDisplays();
        this.visualization.updateVisualization();
    }

    updateStateFromSphericalCoordinates(theta, phi) {
        const r = parseFloat(this.puritySlider.value);
        const newBloch = this.quantumState.sphericalToBloch(theta, phi, r);
        const densityMatrix = this.quantumState.blochToDensityMatrix(newBloch);
        
        this.quantumState.updateState(densityMatrix);
        this.updateAllDisplays();
        if (this.visualization) {
            this.visualization.updateVisualization();
        }
    }

    loadPresetState(stateName) {
        const densityMatrix = this.quantumState.getPresetState(stateName);
        this.quantumState.updateState(densityMatrix);
        this.updateAllDisplays();
        if (this.visualization) {
            this.visualization.updateVisualization();
        }
        this.addFadeInAnimation();
        this.hideError()
    }

    applyNoise() {
        const channelType = this.noiseType.value;
        const probability = parseFloat(this.noiseProbability.value);
        
        if (channelType === 'none' || probability === 0) return;

        const noisyMatrix = this.quantumState.applyNoiseChannel(
            this.quantumState.densityMatrix,
            channelType,
            probability
        );

        this.quantumState.updateState(noisyMatrix);
        this.updateAllDisplays();
        if (this.visualization) {
            this.visualization.updateVisualization();
        }
    }

    updateAllDisplays() {
        const properties = this.quantumState.getQuantumProperties();
        
        // Update Bloch vector displays
        this.displayElements.rx.textContent = properties.blochVector.x.toFixed(3);
        this.displayElements.ry.textContent = properties.blochVector.y.toFixed(3);
        this.displayElements.rz.textContent = properties.blochVector.z.toFixed(3);
        this.displayElements.rmagnitude.textContent = properties.magnitude.toFixed(3);

        // Update quantum properties
        this.displayElements.purityDisplay.textContent = properties.purity.toFixed(3);
        this.displayElements.entropy.textContent = properties.entropy.toFixed(3);
        this.displayElements.trace.textContent = properties.trace.toFixed(3);
        this.displayElements.eigenvalue1.textContent = properties.eigenvalues[0].toFixed(3);
        this.displayElements.eigenvalue2.textContent = properties.eigenvalues[1].toFixed(3);

        // Update matrix display
        this.matrixDisplay.rho00.textContent = properties.densityMatrix[0][0].toString();
        this.matrixDisplay.rho01.textContent = properties.densityMatrix[0][1].toString();
        this.matrixDisplay.rho10.textContent = properties.densityMatrix[1][0].toString();
        this.matrixDisplay.rho11.textContent = properties.densityMatrix[1][1].toString();

        // Update matrix input fields
        this.matrixInputs.rho00.value = properties.densityMatrix[0][0].toString();
        this.matrixInputs.rho01.value = properties.densityMatrix[0][1].toString();
        this.matrixInputs.rho10.value = properties.densityMatrix[1][0].toString();
        this.matrixInputs.rho11.value = properties.densityMatrix[1][1].toString();

        // Update spherical coordinate displays
        const spherical = this.quantumState.blochToSpherical(
            properties.blochVector.x,
            properties.blochVector.y,
            properties.blochVector.z
        );
        this.thetaDisplay.textContent = (spherical.theta * 180 / Math.PI).toFixed(1);
        this.phiDisplay.textContent = (spherical.phi * 180 / Math.PI).toFixed(1);

        // Update purity slider
        this.puritySlider.value = properties.magnitude;
        this.purityValue.textContent = properties.magnitude.toFixed(2);
    }

    addFadeInAnimation() {
        document.querySelector('.visualization').classList.add('fade-in');
        setTimeout(() => {
            document.querySelector('.visualization').classList.remove('fade-in');
        }, 500);
    }

    showError(message) {
        this.matrixError.textContent = message;
        this.matrixError.classList.add('show');
    }

    hideError() {
        this.matrixError.classList.remove('show');
    }

    addPulseAnimation(element) {
        element.classList.add('pulse');
        setTimeout(() => {
            element.classList.remove('pulse');
        }, 1000);
    }

    // Enhanced export with more detailed information
    exportDensityMatrix() {
        const properties = this.quantumState.getQuantumProperties();
        const spherical = this.quantumState.blochToSpherical(
            properties.blochVector.x,
            properties.blochVector.y,
            properties.blochVector.z
        );
        
        const matrixData = {
            timestamp: new Date().toISOString(),
            description: "Quantum state density matrix export",
            densityMatrix: {
                '00': properties.densityMatrix[0][0].toString(),
                '01': properties.densityMatrix[0][1].toString(),
                '10': properties.densityMatrix[1][0].toString(),
                '11': properties.densityMatrix[1][1].toString()
            },
            blochVector: properties.blochVector,
            purity: properties.purity,
            entropy: properties.entropy,
            eigenvalues: properties.eigenvalues,
            sphericalCoordinates: {
                r: spherical.r,
                theta: spherical.theta,
                phi: spherical.phi,
                thetaDegrees: spherical.theta * 180 / Math.PI,
                phiDegrees: spherical.phi * 180 / Math.PI
            }
        };

        const dataStr = JSON.stringify(matrixData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'quantum_state.json';
        link.click();
    }

    exportImage() {
        if (this.visualization && this.visualization.exportImage) {
            const scaleFactor = 5; // increase for higher resolution

            // Save current size
            const renderer = this.visualization.renderer;
            const scene = this.visualization.scene;
            const camera = this.visualization.camera;

            const originalWidth = renderer.domElement.width;
            const originalHeight = renderer.domElement.height;

            // Set larger render size
            renderer.setSize(originalWidth * scaleFactor, originalHeight * scaleFactor, false);
            renderer.render(scene, camera);

            // Export at higher resolution
            const dataURL = renderer.domElement.toDataURL("image/png");

            // Restore original size
            renderer.setSize(originalWidth, originalHeight, false);
            renderer.render(scene, camera);

            // Download
            const link = document.createElement('a');
            link.download = 'bloch_sphere.png';
            link.href = dataURL;
            link.click();

        } else {
            console.error('Visualization not available for image export');
        }
    }


    exportDensityMatrixLatex() {
    const properties = this.quantumState.getQuantumProperties();
    const m = properties.densityMatrix;

    // Create LaTeX for a 2x2 matrix
    const latex = `\\rho = \\begin{bmatrix}
    ${m[0][0].toString()} & ${m[0][1].toString()} \\\\
    ${m[1][0].toString()} & ${m[1][1].toString()}
    \\end{bmatrix}`;

        this.downloadFile(latex, 'quantum_state.tex', 'text/plain');
    }

    exportDensityMatrixCSV() {
        const properties = this.quantumState.getQuantumProperties();
        const m = properties.densityMatrix;
        const csv = `rho00,rho01\n${m[0][0]},${m[0][1]}\n${m[1][0]},${m[1][1]}`;
        this.downloadFile(csv, 'quantum_state.csv', 'text/csv');
    }

    exportTextReport() {
        const properties = this.quantumState.getQuantumProperties();
        const spherical = this.quantumState.blochToSpherical(
            properties.blochVector.x,
            properties.blochVector.y,
            properties.blochVector.z
        );

        const report = `
    Quantum State Report
    ====================
    Bloch Vector: (${properties.blochVector.x.toFixed(3)}, ${properties.blochVector.y.toFixed(3)}, ${properties.blochVector.z.toFixed(3)})
    Magnitude: ${properties.magnitude.toFixed(3)}
    Purity: ${properties.purity.toFixed(3)}
    Entropy: ${properties.entropy.toFixed(3)}
    Eigenvalues: ${properties.eigenvalues.map(v => v.toFixed(3)).join(', ')}

    Density Matrix:
    [ ${properties.densityMatrix[0][0]}, ${properties.densityMatrix[0][1]} ]
    [ ${properties.densityMatrix[1][0]}, ${properties.densityMatrix[1][1]} ]

    Spherical Coordinates:
    r = ${spherical.r.toFixed(3)}
    θ = ${(spherical.theta * 180 / Math.PI).toFixed(2)}°
    φ = ${(spherical.phi * 180 / Math.PI).toFixed(2)}°
        `;
        
        this.downloadFile(report, 'quantum_state.txt', 'text/plain');
    }

    // Generic file downloader
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
}

}

// Export for use in main.js
window.UIController = UIController;