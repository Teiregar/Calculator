import React, { useState, useMemo } from 'react';
import './App.css'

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
        <div className="wrapper">
            <div className="container">
                <h1 className="title">Калькулятор растаможки РБ</h1>

                <div className="layout">
                    <section className="form-section">
                        <div className="field">
                            <label className="label">Тип лица</label>
                            <select name="personType" value={formData.personType} onChange={handleChange} className="select">
                                <option value="physical">Физическое лицо</option>
                                <option value="legal">Юридическое лицо</option>
                            </select>
                        </div>

                        <div className="field">
                            <label className="label">Тип двигателя</label>
                            <select name="engineType" value={formData.engineType} onChange={handleChange} className="select">
                                <option value="fuel">ДВС (Бензин/Дизель)</option>
                                <option value="electric">Электромобиль</option>
                            </select>
                        </div>

                        <div className="field">
                            <label className="label">Возраст автомобиля</label>
                            <select name="ageCategory" value={formData.ageCategory} onChange={handleChange} className="select">
                                <option value="new">До 3-х лет</option>
                                <option value="medium">От 3-х до 5 лет</option>
                                <option value="old">Более 5 лет</option>
                            </select>
                        </div>

                        <div className="field">
                            <label className="label">Стоимость (€)</label>
                            <input type="number" name="priceEur" value={formData.priceEur} onChange={handleChange} className="input" />
                        </div>

                        <div className="field">
                            <label className="label">Объем двигателя (см³)</label>
                            <input type="number" name="engineVolumeCm3" value={formData.engineVolumeCm3} onChange={handleChange} className="input" placeholder="Например: 1600" />
                        </div>

                        {formData.personType === 'physical' && (
                            <div className="checkbox-container">
                                <input type="checkbox" id="u140" name="isPrivileged" checked={formData.isPrivileged} onChange={handleChange} />
                                <label htmlFor="u140" className="checkbox-label">Льгота (Указ №140)</label>
                            </div>
                        )}
                    </section>

                    <section className="result-section">
                        <h2 className="result-title">Итого к оплате:</h2>
                        <div className="total-amount">{result.total.toLocaleString()} €</div>

                        <div className="divider" />

                        <div className="row">
                            <span>Пошлина:</span>
                            <span className="bold">{result.customsDuty.toLocaleString()} €</span>
                        </div>

                        <div className="row">
                            <span>Утильсбор:</span>
                            <span>{result.utilizationFee} €</span>
                        </div>

                        <div className="row">
                            <span>Оформление:</span>
                            <span>{result.customsFee} €</span>
                        </div>

                        {formData.isPrivileged && (
                            <div className="badge">Скидка 50% применена</div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};