/**
 * Quantum Mechanics Calculations for Bloch Sphere Visualization
 */

class Complex {
    constructor(real, imag = 0) {
        this.real = real;
        this.imag = imag;
    }

    add(other) {
        return new Complex(this.real + other.real, this.imag + other.imag);
    }

    subtract(other) {
        return new Complex(this.real - other.real, this.imag - other.imag);
    }

    multiply(other) {
        if (typeof other === 'number') {
            return new Complex(this.real * other, this.imag * other);
        }
        const real = this.real * other.real - this.imag * other.imag;
        const imag = this.real * other.imag + this.imag * other.real;
        return new Complex(real, imag);
    }

    conjugate() {
        return new Complex(this.real, -this.imag);
    }

    magnitude() {
        return Math.sqrt(this.real * this.real + this.imag * this.imag);
    }

    toString() {
        if (Math.abs(this.imag) < 1e-10) {
            return this.real.toFixed(3);
        }
        if (Math.abs(this.real) < 1e-10) {
            return (this.imag >= 0 ? '' : '-') + Math.abs(this.imag).toFixed(3) + 'i';
        }
        const sign = this.imag >= 0 ? '+' : '-';
        return `${this.real.toFixed(3)}${sign}${Math.abs(this.imag).toFixed(3)}i`;
    }

    static parse(str) {
        str = str.trim().replace(/\s/g, '');
        if (!str) return new Complex(0);

        // Handle pure imaginary numbers
        if (str === 'i') return new Complex(0, 1);
        if (str === '-i') return new Complex(0, -1);

        // Handle pure real numbers
        if (!str.includes('i')) {
            return new Complex(parseFloat(str) || 0);
        }

        // Handle complex numbers
        const parts = str.match(/([+-]?\d*\.?\d*)\s*([+-]?\d*\.?\d*)i/);
        if (parts) {
            const real = parseFloat(parts[1]) || 0;
            let imag = parseFloat(parts[2]) || 0;
            if (parts[2] === '' || parts[2] === '+') imag = 1;
            if (parts[2] === '-') imag = -1;
            return new Complex(real, imag);
        }

        // Fallback parsing
        if (str.includes('+')) {
            const [realPart, imagPart] = str.split('+');
            const real = parseFloat(realPart) || 0;
            const imag = parseFloat(imagPart.replace('i', '')) || 1;
            return new Complex(real, imag);
        } else if (str.lastIndexOf('-') > 0) {
            const lastMinus = str.lastIndexOf('-');
            const realPart = str.substring(0, lastMinus);
            const imagPart = str.substring(lastMinus);
            const real = parseFloat(realPart) || 0;
            const imag = parseFloat(imagPart.replace('i', '')) || -1;
            return new Complex(real, imag);
        }

        return new Complex(0);
    }
}

class QuantumState {
    constructor() {
        // Pauli matrices
        this.sigmaX = [
            [new Complex(0), new Complex(1)],
            [new Complex(1), new Complex(0)]
        ];
        this.sigmaY = [
            [new Complex(0), new Complex(0, -1)],
            [new Complex(0, 1), new Complex(0)]
        ];
        this.sigmaZ = [
            [new Complex(1), new Complex(0)],
            [new Complex(0), new Complex(-1)]
        ];
        this.identity = [
            [new Complex(1), new Complex(0)],
            [new Complex(0), new Complex(1)]
        ];

        // Current state
        this.densityMatrix = [
            [new Complex(1), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];
        this.blochVector = { x: 0, y: 0, z: 1 };
    }

    // Convert spherical coordinates to Cartesian Bloch vector
    sphericalToBloch(theta, phi, r) {
        return {
            x: r * Math.sin(theta) * Math.cos(phi),
            y: r * Math.sin(theta) * Math.sin(phi),
            z: r * Math.cos(theta)
        };
    }

    // Convert Cartesian coordinates to spherical
    blochToSpherical(x, y, z) {
        const r = Math.sqrt(x*x + y*y + z*z);
        const theta = Math.acos(z / (r || 1));
        const phi = Math.atan2(y, x);
        return { r, theta, phi };
    }

    // Generate density matrix from Bloch vector
    blochToDensityMatrix(blochVector) {
        const { x, y, z } = blochVector;
        
        // ρ = (I + r⃗·σ⃗) / 2
        const rho = [
            [new Complex(0), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                rho[i][j] = this.identity[i][j].multiply(0.5)
                    .add(this.sigmaX[i][j].multiply(x * 0.5))
                    .add(this.sigmaY[i][j].multiply(y * 0.5))
                    .add(this.sigmaZ[i][j].multiply(z * 0.5));
            }
        }

        return rho;
    }

    // Extract Bloch vector from density matrix
    densityMatrixToBloch(rho) {
        // r⃗ = Tr(ρσ⃗)
        const x = this.trace(this.multiplyMatrices(rho, this.sigmaX)).real;
        const y = this.trace(this.multiplyMatrices(rho, this.sigmaY)).real;
        const z = this.trace(this.multiplyMatrices(rho, this.sigmaZ)).real;

        return { x, y, z };
    }

    // Matrix multiplication
    multiplyMatrices(A, B) {
        const result = [
            [new Complex(0), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                for (let k = 0; k < 2; k++) {
                    result[i][j] = result[i][j].add(A[i][k].multiply(B[k][j]));
                }
            }
        }

        return result;
    }

    // Matrix trace
    trace(matrix) {
        return matrix[0][0].add(matrix[1][1]);
    }

    // Validate density matrix properties
    validateDensityMatrix(rho) {
        const errors = [];

        // Check Hermiticity: ρ = ρ†
        const tolerance = 1e-10;
        if (Math.abs(rho[0][1].real - rho[1][0].real) > tolerance ||
            Math.abs(rho[0][1].imag + rho[1][0].imag) > tolerance) {
            errors.push("Matrix is not Hermitian");
        }

        // Check trace = 1
        const tr = this.trace(rho).real;
        if (Math.abs(tr - 1) > tolerance) {
            errors.push(`Trace = ${tr.toFixed(3)}, should be 1.000`);
        }

        // Check positive semi-definite (eigenvalues ≥ 0)
        const eigenvalues = this.getEigenvalues(rho);
        if (eigenvalues.some(λ => λ < -tolerance)) {
            errors.push("Matrix has negative eigenvalues");
        }

        return errors;
    }

    // Calculate eigenvalues of 2x2 matrix
    getEigenvalues(matrix) {
        const a = matrix[0][0].real;
        const b = matrix[0][1];
        const c = matrix[1][0];
        const d = matrix[1][1].real;

        // For 2x2 matrix [[a,b],[c,d]], characteristic polynomial is λ² - (a+d)λ + (ad-bc)
        const trace = a + d;
        const det = a * d - (b.real * c.real - b.imag * c.imag);
        
        const discriminant = trace * trace - 4 * det;
        const sqrtDisc = Math.sqrt(Math.abs(discriminant));

        const lambda1 = (trace + sqrtDisc) / 2;
        const lambda2 = (trace - sqrtDisc) / 2;

        return [lambda1, lambda2].sort((a, b) => b - a);
    }

    // Calculate purity: Tr(ρ²)
    getPurity(rho) {
        const rhoSquared = this.multiplyMatrices(rho, rho);
        return this.trace(rhoSquared).real;
    }

    // Calculate linear entropy: 1 - Tr(ρ²)
    getLinearEntropy(rho) {
        return 1 - this.getPurity(rho);
    }

    // Calculate von Neumann entropy: -Tr(ρ log₂ ρ)
    getEntropy(rho) {
        const eigenvalues = this.getEigenvalues(rho);
        let entropy = 0;
        
        for (const λ of eigenvalues) {
            if (λ > 1e-15) {
                entropy -= λ * Math.log2(λ);
            }
        }
        
        return entropy;
    }

    // Preset quantum states
    getPresetState(stateName) {
        switch (stateName) {
            case 'zero':
                return [
                    [new Complex(1), new Complex(0)],
                    [new Complex(0), new Complex(0)]
                ];
            case 'one':
                return [
                    [new Complex(0), new Complex(0)],
                    [new Complex(0), new Complex(1)]
                ];
            case 'plus':
                return [
                    [new Complex(0.5), new Complex(0.5)],
                    [new Complex(0.5), new Complex(0.5)]
                ];
            case 'minus':
                return [
                    [new Complex(0.5), new Complex(-0.5)],
                    [new Complex(-0.5), new Complex(0.5)]
                ];
            case 'iplus':
                return [
                    [new Complex(0.5), new Complex(0, -0.5)],
                    [new Complex(0, 0.5), new Complex(0.5)]
                ];
            case 'iminus':
                return [
                    [new Complex(0.5), new Complex(0, 0.5)],
                    [new Complex(0, -0.5), new Complex(0.5)]
                ];
            case 'mixed':
                return [
                    [new Complex(0.5), new Complex(0)],
                    [new Complex(0), new Complex(0.5)]
                ];
            default:
                return this.getPresetState('zero');
        }
    }

    // Apply noise channels
    applyNoiseChannel(rho, channelType, probability) {
        switch (channelType) {
            case 'bitflip':
                return this.applyBitFlipChannel(rho, probability);
            case 'phaseflip':
                return this.applyPhaseFlipChannel(rho, probability);
            case 'depolarizing':
                return this.applyDepolarizingChannel(rho, probability);
            default:
                return rho;
        }
    }

    // Bit flip channel: ε(ρ) = (1-p)ρ + pXρX
    applyBitFlipChannel(rho, p) {
        const XrhoX = this.multiplyMatrices(this.multiplyMatrices(this.sigmaX, rho), this.sigmaX);
        
        const result = [
            [new Complex(0), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                result[i][j] = rho[i][j].multiply(1 - p).add(XrhoX[i][j].multiply(p));
            }
        }

        return result;
    }

    // Phase flip channel: ε(ρ) = (1-p)ρ + pZρZ
    applyPhaseFlipChannel(rho, p) {
        const ZrhoZ = this.multiplyMatrices(this.multiplyMatrices(this.sigmaZ, rho), this.sigmaZ);
        
        const result = [
            [new Complex(0), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                result[i][j] = rho[i][j].multiply(1 - p).add(ZrhoZ[i][j].multiply(p));
            }
        }

        return result;
    }

    // Depolarizing channel: ε(ρ) = (1-p)ρ + p(I/2)
    applyDepolarizingChannel(rho, p) {
        const maxMixed = [
            [new Complex(0.5), new Complex(0)],
            [new Complex(0), new Complex(0.5)]
        ];

        const result = [
            [new Complex(0), new Complex(0)],
            [new Complex(0), new Complex(0)]
        ];

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                result[i][j] = rho[i][j].multiply(1 - p).add(maxMixed[i][j].multiply(p));
            }
        }

        return result;
    }

    // Update current state
    updateState(newDensityMatrix) {
        this.densityMatrix = newDensityMatrix;
        this.blochVector = this.densityMatrixToBloch(newDensityMatrix);
    }

    // Get current quantum properties
    getQuantumProperties() {
        const eigenvalues = this.getEigenvalues(this.densityMatrix);
        const purity = this.getPurity(this.densityMatrix);
        const entropy = this.getEntropy(this.densityMatrix);
        const trace = this.trace(this.densityMatrix).real;
        
        const magnitude = Math.sqrt(
            this.blochVector.x ** 2 + 
            this.blochVector.y ** 2 + 
            this.blochVector.z ** 2
        );

        return {
            blochVector: this.blochVector,
            magnitude,
            purity,
            entropy,
            eigenvalues,
            trace,
            densityMatrix: this.densityMatrix
        };
    }
}

// Export for use in other modules
window.Complex = Complex;
window.QuantumState = QuantumState;