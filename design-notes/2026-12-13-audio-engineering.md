# Astral Audio Engineering Laboratory
13 December 2026 — preliminary design discussion, not a validated circuit.

## PA-01 educational power amplifier
Single 99 × 99 mm mono Class AB board, predominantly through-hole, intended to drive a real speaker. Investigate operation from a ±30 V bench supply, output swing, clipping, power into a rated dummy load (P = Vrms²/R), dissipation and heatsinking. Provide functional silkscreen zones matching schematic, SPICE simulation and handbook.

Test points: input, differential error signal, voltage amplifier stage, bias spreader, upper/lower drivers, output, feedback, both supply rails and both emitter resistor voltage drops. Provide dedicated signal ground scope posts. Measure emitter current from voltage drop and resistance; use differential measurement where required, never attach grounded scope clips to live rails.

Proposed controls: safely limited bias adjustment, Class B/AB selection, selectable gain (20/26/30 dB provisional), feedback and compensation experiments, optional offset trim. Validate stability and safe operating area for every setting; avoid unrestricted feedback disconnection. Consider supply LEDs, clipping indicator, heatsink temperature sensor, speaker DC protection, external dummy load terminals, protected attenuated audio-interface output and loop injection connector. Design loop injection with DC feedback intact.

## DA-01 distortion analyser
Companion 99 × 99 mm board, initially fixed 1 kHz, regulated ±15 V supply proposed. Four sections: low-distortion Wien bridge oscillator with amplitude stabilisation; precision input attenuator; adjustable active twin-T notch with frequency and depth trims; low-noise residual amplifier (NE5532 candidate), selectable ×1/×10/×100. External scope and bandwidth-appropriate true-RMS meter initially; no display required. Separate SG-01 generator board is an alternative later architecture.

Feed a pure sine wave to PA-01, measure total output RMS, remove fundamental with notch, measure residual RMS corrected for attenuation and gain. THD+N (%) = 100 × corrected residual RMS / total signal RMS. Specify measurement bandwidth and notch response; correct for harmonic attenuation where needed. At 10 Vrms, residuals of 1 V, 100 mV, 10 mV, 1 mV and 100 µV correspond to 10%, 1%, 0.1%, 0.01% and 0.001% respectively. These are illustrative, not measured results.

Initial target 0.1% reliable measurement; 0.01% stretch objective. Fundamental rejection of 80 dB alone leaves 0.01% residual, so accurate measurement at that level requires appreciably deeper rejection and a lower instrument noise/distortion floor. Validate generator and analyser by loopback, calibrate gain and notch depth, manage hum and grounding, assess component tolerances and thermal drift. Provisional component budget £15–25 excluding PCB, enclosure, supply and instruments; not a priced BOM.

Alternative digital method: protected attenuated output to audio interface, FFT to measure individual harmonics and THD separately from noise. Calibrate interface and source loopback, avoid clipping and spectral leakage. Compare analogue THD+N with digital results at a stated bandwidth.

## Teaching programme
1. Assembly, soldering and safe current-limited commissioning.
2. DC operating points and differential amplifier.
3. Gain and decibels.
4. Class B/AB, quiescent current and crossover distortion (scope and listening).
5. Clipping, maximum power, efficiency and thermal stability.
6. Negative feedback, error signal and loop gain.
7. Frequency response, Bode plots, poles, zeros and compensation.
8. SPICE modelling and comparison with bench measurements.
9. Oscillator purity, notch filters, calibration, harmonics and Fourier analysis.
10. Plot THD+N versus bias, output power and feedback; compare with FFT and listen at safe levels.

## Next steps
Choose amplifier topology and device ratings, simulate bias and thermal stability, design protection and test interfaces, prototype oscillator and notch separately, establish measurement floor, then develop KiCad boards and student exercises. All designations, dimensions, cost and performance targets remain provisional. No schematic or PCB has yet been validated by this discussion.
