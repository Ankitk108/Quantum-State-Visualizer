/**
 * User Interface Controller for Quantum Visualization
 */

class UIController {
    constructor(quantumState, visualization) {
        this.quantumState = quantumState;
        this.visualization = visualization;
        this.urlParams = new URLSearchParams(window.location.search);
        this.initializeElements();
        this.bindEvents();
        this.loadFromURL();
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
        this.copyMatrixBtn = document.getElementById('copyMatrix');
        this.pasteMatrixBtn = document.getElementById('pasteMatrix');
        this.shareLinkBtn = document.getElementById('shareLink');
        this.colorSchemeSelect = document.getElementById('colorScheme');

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
        this.touchEffect = document.getElementById('touchEffect');
        this.toast = document.getElementById('toast');

        this.initTouchEffectAnimation();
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

        // Clipboard buttons
        this.copyMatrixBtn.addEventListener('click', () => {
            this.copyMatrixToClipboard();
            this.addButtonClickEffect(this.copyMatrixBtn);
        });

        this.pasteMatrixBtn.addEventListener('click', () => {
            this.pasteMatrixFromClipboard();
            this.addButtonClickEffect(this.pasteMatrixBtn);
        });

        // Share link button
        this.shareLinkBtn.addEventListener('click', () => {
            this.generateShareLink();
            this.addButtonClickEffect(this.shareLinkBtn);
        });

        // Color scheme selector
        this.colorSchemeSelect.addEventListener('change', (e) => {
            this.changeColorScheme(e.target.value);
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

    // Color scheme management
    changeColorScheme(scheme) {
        document.body.setAttribute('data-theme', scheme);
        this.updateURLParams({ theme: scheme });
        this.showToast(`Color scheme changed to ${scheme}`, 'success');
        
        // Update visualization colors if needed
        if (this.visualization) {
            this.visualization.updateColorScheme(scheme);
        }
    }

    // Touch effect for interactions
    showTouchEffect(x, y) {
        this.touchEffect.style.left = (x - 50) + 'px';
        this.touchEffect.style.top = (y - 50) + 'px';
        this.touchEffect.classList.remove('fade-out');
        this.touchEffect.classList.add('active');
        
        setTimeout(() => {
            this.touchEffect.classList.remove('active');
            this.touchEffect.classList.add('fade-out');
        }, 200);
        
        setTimeout(() => {
            this.touchEffect.classList.remove('fade-out');
        }, 800);
    }

initTouchEffectAnimation() {
    const el = this.touchEffect;
    this.touchEffectTimeline = gsap.timeline({ paused: true });
    this.touchEffectTimeline
        .set(el, { opacity: 0, scale: 0 })
        .to(el, { opacity: 1, scale: 0.3, duration: 0.1, ease: "expo.in" })
        .to(el, { opacity: 0, scale: 1, duration: 2, ease: "expo.out" })
        // .set(el, { opacity: 1, scale: 0 });
}

showTouchEffect(x, y) {
    if (this.puritySlider.value >= 0.8) {
        this.touchEffect.style.left = (x - 50) + 'px';
        this.touchEffect.style.top = (y - 50) + 'px';
        this.touchEffectTimeline.restart();
    }
}



    // Button click effect
    addButtonClickEffect(button) {
        button.classList.add('clicked');
        setTimeout(() => {
            button.classList.remove('clicked');
        }, 300);
    }

    // URL parameter management
    updateURLParams(params) {
        const url = new URL(window.location);
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined) {
                url.searchParams.set(key, params[key]);
            } else {
                url.searchParams.delete(key);
            }
        });
        window.history.replaceState({}, '', url);
    }

    loadFromURL() {
        // Load color scheme
        const theme = this.urlParams.get('theme');
        if (theme) {
            this.colorSchemeSelect.value = theme;
            this.changeColorScheme(theme);
        }

        // Load quantum state from URL
        const stateData = this.urlParams.get('state');
        if (stateData) {
            try {
                const decoded = JSON.parse(atob(stateData));
                const densityMatrix = [
                    [new Complex(decoded.rho00.real, decoded.rho00.imag), new Complex(decoded.rho01.real, decoded.rho01.imag)],
                    [new Complex(decoded.rho10.real, decoded.rho10.imag), new Complex(decoded.rho11.real, decoded.rho11.imag)]
                ];
                this.quantumState.updateState(densityMatrix);
                this.showToast('State loaded from URL', 'success');
            } catch (error) {
                console.error('Failed to load state from URL:', error);
                this.showToast('Failed to load state from URL', 'error');
            }
        }

        // Load purity
        const purity = this.urlParams.get('purity');
        if (purity) {
            this.puritySlider.value = purity;
            this.purityValue.textContent = parseFloat(purity).toFixed(2);
        }
    }

    generateShareLink() {
        const properties = this.quantumState.getQuantumProperties();
        const stateData = {
            rho00: { real: properties.densityMatrix[0][0].real, imag: properties.densityMatrix[0][0].imag },
            rho01: { real: properties.densityMatrix[0][1].real, imag: properties.densityMatrix[0][1].imag },
            rho10: { real: properties.densityMatrix[1][0].real, imag: properties.densityMatrix[1][0].imag },
            rho11: { real: properties.densityMatrix[1][1].real, imag: properties.densityMatrix[1][1].imag }
        };

        const encoded = btoa(JSON.stringify(stateData));
        const currentTheme = document.body.getAttribute('data-theme') || 'cyan';
        
        this.updateURLParams({
            state: encoded,
            purity: properties.magnitude.toFixed(3),
            theme: currentTheme
        });

        // Copy to clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            this.showToast('Share link copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy link', 'error');
        });
    }

    // Clipboard operations
    async copyMatrixToClipboard() {
        const properties = this.quantumState.getQuantumProperties();
        const matrixText = `${properties.densityMatrix[0][0].toString()}\t${properties.densityMatrix[0][1].toString()}\n${properties.densityMatrix[1][0].toString()}\t${properties.densityMatrix[1][1].toString()}`;
        
        try {
            await navigator.clipboard.writeText(matrixText);
            this.showToast('Matrix copied to clipboard!', 'success');
        } catch (error) {
            this.showToast('Failed to copy matrix', 'error');
        }
    }

    async pasteMatrixFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            
            if (lines.length !== 2) {
                throw new Error('Invalid matrix format');
            }

            const row1 = lines[0].split('\t');
            const row2 = lines[1].split('\t');

            if (row1.length !== 2 || row2.length !== 2) {
                throw new Error('Invalid matrix format');
            }

            // Parse complex numbers
            const rho00 = Complex.parse(row1[0]);
            const rho01 = Complex.parse(row1[1]);
            const rho10 = Complex.parse(row2[0]);
            const rho11 = Complex.parse(row2[1]);

            const densityMatrix = [
                [rho00, rho01],
                [rho10, rho11]
            ];

            // Validate and update
            const errors = this.quantumState.validateDensityMatrix(densityMatrix);
            if (errors.length > 0) {
                throw new Error(errors.join('; '));
            }

            this.quantumState.updateState(densityMatrix);
            this.updateAllDisplays();
            this.visualization.updateVisualization();
            this.showToast('Matrix pasted successfully!', 'success');
            this.hideError();

        } catch (error) {
            this.showToast(`Failed to paste matrix: ${error.message}`, 'error');
        }
    }

    // Toast notification system
    showToast(message, type = 'info') {
        this.toast.textContent = message;
        this.toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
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
        this.updateURLParams({
            state: btoa(JSON.stringify({
                rho00: { real: densityMatrix[0][0].real, imag: densityMatrix[0][0].imag },
                rho01: { real: densityMatrix[0][1].real, imag: densityMatrix[0][1].imag },
                rho10: { real: densityMatrix[1][0].real, imag: densityMatrix[1][0].imag },
                rho11: { real: densityMatrix[1][1].real, imag: densityMatrix[1][1].imag }
            })),
            purity: r.toFixed(3)
        });
        this.updateAllDisplays();
        if (this.visualization) {
            this.visualization.updateVisualization();
        }
    }

    loadPresetState(stateName) {
        const densityMatrix = this.quantumState.getPresetState(stateName);
        this.quantumState.updateState(densityMatrix);
        this.updateURLParams({
            state: btoa(JSON.stringify({
                rho00: { real: densityMatrix[0][0].real, imag: densityMatrix[0][0].imag },
                rho01: { real: densityMatrix[0][1].real, imag: densityMatrix[0][1].imag },
                rho10: { real: densityMatrix[1][0].real, imag: densityMatrix[1][0].imag },
                rho11: { real: densityMatrix[1][1].real, imag: densityMatrix[1][1].imag }
            })),
            preset: stateName
        });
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
        this.showToast(`Applied ${channelType} noise (p=${probability})`, 'success');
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
        
        // Update URL parameters
        this.updateURLParams({
            purity: properties.magnitude.toFixed(3)
        });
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