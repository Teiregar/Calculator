import React, { useState, useMemo } from 'react';

type PersonType = 'physical' | 'legal';
type EngineType = 'fuel' | 'electric';
type AgeCategory = 'new' | 'medium' | 'old';

interface CarData {
    priceEur: number;
    ageCategory: AgeCategory;
    engineVolumeCm3: number;
    engineType: EngineType;
    isPrivileged: boolean;
    personType: PersonType;
}

interface CalculationResult {
    customsDuty: number;
    utilizationFee: number;
    customsFee: number;
    total: number;
}

class BelarusCustomsCalculator {
    private readonly CUSTOMS_FEE = 40;

    public calculate(car: CarData): CalculationResult {
        const baseDuty = car.engineType === 'electric'
            ? (car.personType === 'physical' ? 0 : car.priceEur * 0.15)
            : (car.personType === 'physical'
                ? this.calculatePhysicalFuelDuty(car)
                : this.calculateLegalFuelDuty(car));

        const finalDuty = (car.isPrivileged && car.personType === 'physical')
            ? baseDuty * 0.5
            : baseDuty;

        const utilFee = car.personType === 'physical'
            ? (car.ageCategory === 'new' ? 150 : 220)
            : 1200;

        return {
            customsDuty: Math.round(finalDuty),
            utilizationFee: utilFee,
            customsFee: this.CUSTOMS_FEE,
            total: Math.round(finalDuty + utilFee + this.CUSTOMS_FEE)
        };
    }

    private calculatePhysicalFuelDuty(car: CarData): number {
        const { ageCategory, engineVolumeCm3, priceEur } = car;

        if (ageCategory === 'new') {
            if (priceEur <= 8500) return Math.max(priceEur * 0.54, engineVolumeCm3 * 2.5);
            if (priceEur <= 16700) return Math.max(priceEur * 0.48, engineVolumeCm3 * 3.5);
            if (priceEur <= 42300) return Math.max(priceEur * 0.48, engineVolumeCm3 * 5.5);
            if (priceEur <= 84500) return Math.max(priceEur * 0.48, engineVolumeCm3 * 7.5);
            if (priceEur <= 169000) return Math.max(priceEur * 0.48, engineVolumeCm3 * 15);
            return Math.max(priceEur * 0.48, engineVolumeCm3 * 20);
        }

        if (ageCategory === 'medium') {
            if (engineVolumeCm3 <= 1000) return engineVolumeCm3 * 1.5;
            if (engineVolumeCm3 <= 1500) return engineVolumeCm3 * 1.7;
            if (engineVolumeCm3 <= 1800) return engineVolumeCm3 * 2.5;
            if (engineVolumeCm3 <= 2300) return engineVolumeCm3 * 2.7;
            if (engineVolumeCm3 <= 3000) return engineVolumeCm3 * 3.0;
            return engineVolumeCm3 * 3.6;
        }

        if (engineVolumeCm3 <= 1000) return engineVolumeCm3 * 3.0;
        if (engineVolumeCm3 <= 1500) return engineVolumeCm3 * 3.2;
        if (engineVolumeCm3 <= 1800) return engineVolumeCm3 * 3.5;
        if (engineVolumeCm3 <= 2300) return engineVolumeCm3 * 4.8;
        if (engineVolumeCm3 <= 3000) return engineVolumeCm3 * 5.0;
        return engineVolumeCm3 * 5.7;
    }

    private calculateLegalFuelDuty(car: CarData): number {
        const baseDuty = car.priceEur * 0.15;
        const vat = (car.priceEur + baseDuty) * 0.20;
        return baseDuty + vat;
    }
}

export const App = () => {
    const calculator = useMemo(() => new BelarusCustomsCalculator(), []);

    const [formData, setFormData] = useState<CarData>({
        priceEur: 12000,
        ageCategory: 'medium',
        engineVolumeCm3: 1600,
        engineType: 'fuel',
        isPrivileged: false,
        personType: 'physical',
    });

    const result = useMemo(() => calculator.calculate(formData), [formData, calculator]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isChecked = (e.target as HTMLInputElement).checked;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? isChecked :
                type === 'number' ? Number(value) : value
        }));
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.container}>
                <h1 style={styles.title}>Калькулятор растаможки РБ</h1>

                <div style={styles.layout}>
                    <section style={styles.formSection}>
                        <div style={styles.field}>
                            <label style={styles.label}>Тип лица</label>
                            <select name="personType" value={formData.personType} onChange={handleChange} style={styles.select}>
                                <option value="physical">Физическое лицо</option>
                                <option value="legal">Юридическое лицо</option>
                            </select>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Тип двигателя</label>
                            <select name="engineType" value={formData.engineType} onChange={handleChange} style={styles.select}>
                                <option value="fuel">ДВС (Бензин/Дизель)</option>
                                <option value="electric">Электромобиль</option>
                            </select>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Возраст автомобиля</label>
                            <select name="ageCategory" value={formData.ageCategory} onChange={handleChange} style={styles.select}>
                                <option value="new">До 3-х лет</option>
                                <option value="medium">От 3-х до 5 лет</option>
                                <option value="old">Более 5 лет</option>
                            </select>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Стоимость (€)</label>
                            <input type="number" name="priceEur" value={formData.priceEur} onChange={handleChange} style={styles.input} />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Объем двигателя (см³)</label>
                            <input type="number" name="engineVolumeCm3" value={formData.engineVolumeCm3} onChange={handleChange} style={styles.input} placeholder="Например: 1600" />
                        </div>

                        {formData.personType === 'physical' && (
                            <div style={styles.checkboxContainer}>
                                <input type="checkbox" id="u140" name="isPrivileged" checked={formData.isPrivileged} onChange={handleChange} />
                                <label htmlFor="u140" style={styles.checkboxLabel}>Льгота (Указ №140)</label>
                            </div>
                        )}
                    </section>

                    <section style={styles.resultSection}>
                        <h2 style={styles.resultTitle}>Итого к оплате:</h2>
                        <div style={styles.totalAmount}>{result.total.toLocaleString()} €</div>
                        <div style={styles.divider} />
                        <div style={styles.row}><span>Пошлина:</span><span style={styles.bold}>{result.customsDuty.toLocaleString()} €</span></div>
                        <div style={styles.row}><span>Утильсбор:</span><span>{result.utilizationFee} €</span></div>
                        <div style={styles.row}><span>Оформление:</span><span>{result.customsFee} €</span></div>
                    </section>
                </div>
            </div>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    wrapper: { backgroundColor: '#f4f7f6', minHeight: '100vh', padding: '40px 20px' },
    container: {
        maxWidth: '900px',
        margin: '0 auto',
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        fontFamily: 'Segoe UI, Roboto, sans-serif'
    },
    title: { textAlign: 'center', marginBottom: '30px', color: '#1a1a1a', fontSize: '24px' },
    layout: { display: 'flex', gap: '40px', flexWrap: 'wrap' },
    formSection: { flex: '1 1 400px' },
    resultSection: {
        flex: '1 1 300px',
        backgroundColor: '#f8f9fa',
        padding: '25px',
        borderRadius: '10px',
        border: '1px solid #e9ecef'
    },
    field: { marginBottom: '18px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', color: '#666', fontWeight: 500 },
    input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' },
    select: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', backgroundColor: '#fff' },
    checkboxContainer: { display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' },
    checkboxLabel: { fontSize: '14px', color: '#333', cursor: 'pointer' },
    resultTitle: { fontSize: '18px', color: '#444', marginBottom: '10px' },
    totalAmount: { fontSize: '36px', fontWeight: 'bold', color: '#007bff', marginBottom: '20px' },
    divider: { height: '1px', backgroundColor: '#dee2e6', margin: '15px 0' },
    row: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '15px' },
    bold: { fontWeight: 'bold' },
    badge: {
        marginTop: '20px',
        padding: '8px',
        backgroundColor: '#d4edda',
        color: '#155724',
        borderRadius: '4px',
        fontSize: '13px',
        textAlign: 'center'
    }
};