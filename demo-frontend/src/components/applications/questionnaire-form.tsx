'use client';

import { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useSubmitQuestionnaire, type QuestionnaireField } from '@/lib/hooks';

export type { QuestionnaireField };

// ===== Conditional display logic (mirrors server-side condition-evaluator) =====

type SimpleShowIf = {
    questionKey: string;
    operator?: string;
    value?: unknown;
    values?: unknown[];
    // Legacy simple format support
    equals?: unknown;
    notEquals?: unknown;
    contains?: string;
    greaterThan?: number;
    lessThan?: number;
};

type CompoundShowIf = {
    all?: ShowIfCondition[];
    any?: ShowIfCondition[];
};

type ShowIfCondition = SimpleShowIf | CompoundShowIf;

function isCompound(c: ShowIfCondition): c is CompoundShowIf {
    return 'all' in c || 'any' in c;
}

function evaluateSimpleShowIf(cond: SimpleShowIf, answers: Record<string, unknown>): boolean {
    const answer = answers[cond.questionKey];

    // New format: { questionKey, operator, value }
    if (cond.operator) {
        switch (cond.operator) {
            case 'EQUALS': return answer === cond.value;
            case 'NOT_EQUALS': return answer !== cond.value;
            case 'IN': return Array.isArray(cond.values) && cond.values.includes(answer);
            case 'NOT_IN': return Array.isArray(cond.values) && !cond.values.includes(answer);
            case 'GREATER_THAN': return typeof answer === 'number' && answer > (cond.value as number);
            case 'LESS_THAN': return typeof answer === 'number' && answer < (cond.value as number);
            case 'GREATER_THAN_OR_EQUAL': return typeof answer === 'number' && answer >= (cond.value as number);
            case 'LESS_THAN_OR_EQUAL': return typeof answer === 'number' && answer <= (cond.value as number);
            case 'EXISTS': return answer !== null && answer !== undefined;
            case 'NOT_EXISTS': return answer === null || answer === undefined;
            default: return true;
        }
    }

    // Legacy format: { questionKey, equals?, notEquals?, contains?, greaterThan?, lessThan? }
    if (cond.equals !== undefined) return answer === cond.equals;
    if (cond.notEquals !== undefined) return answer !== cond.notEquals;
    if (cond.greaterThan !== undefined) return typeof answer === 'number' && answer > cond.greaterThan;
    if (cond.lessThan !== undefined) return typeof answer === 'number' && answer < cond.lessThan;
    if (cond.contains !== undefined) return typeof answer === 'string' && answer.includes(cond.contains);

    return true;
}

function evaluateShowIf(cond: ShowIfCondition, answers: Record<string, unknown>): boolean {
    if (isCompound(cond)) {
        if (cond.all) return cond.all.every((c) => evaluateShowIf(c, answers));
        if (cond.any) return cond.any.some((c) => evaluateShowIf(c, answers));
        return true;
    }
    return evaluateSimpleShowIf(cond, answers);
}

interface QuestionnaireFormProps {
    applicationId: string;
    phaseId: string;
    fields: QuestionnaireField[];
    phaseName?: string;
    onSubmitSuccess?: () => void;
}

export function QuestionnaireForm({
    applicationId,
    phaseId,
    fields,
    phaseName = 'Questionnaire',
    onSubmitSuccess,
}: QuestionnaireFormProps) {
    const submitQuestionnaire = useSubmitQuestionnaire();

    // Initialize answers from existing answers or defaults
    const initialAnswers = useMemo(() => {
        const answers: Record<string, unknown> = {};
        fields.forEach((field) => {
            if (field.answer !== undefined && field.answer !== null) {
                answers[field.name] = field.answer;
            } else if (field.defaultValue !== undefined && field.defaultValue !== null) {
                answers[field.name] = field.defaultValue;
            } else {
                // Set empty defaults based on type
                switch (field.fieldType) {
                    case 'CHECKBOX':
                        answers[field.name] = false;
                        break;
                    case 'MULTI_SELECT':
                        answers[field.name] = [];
                        break;
                    default:
                        answers[field.name] = '';
                }
            }
        });
        return answers;
    }, [fields]);

    const [answers, setAnswers] = useState<Record<string, unknown>>(initialAnswers);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const updateAnswer = useCallback((fieldName: string, value: unknown) => {
        setAnswers((prev) => ({ ...prev, [fieldName]: value }));
        // Clear error when user types
        setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[fieldName];
            return newErrors;
        });
        // When an answer changes, clear answers of fields that just became hidden
        setAnswers((prev) => {
            const updated = { ...prev, [fieldName]: value };
            // Re-evaluate visibility for all fields after this change
            const cleared: Record<string, unknown> = {};
            fields.forEach((field) => {
                if (!checkFieldVisible(field, updated)) {
                    // Clear hidden field answers so they don't get submitted
                    if (updated[field.name] !== '' && updated[field.name] !== undefined && updated[field.name] !== null) {
                        cleared[field.name] = field.fieldType === 'CHECKBOX' ? false : field.fieldType === 'MULTI_SELECT' ? [] : '';
                    }
                }
            });
            return Object.keys(cleared).length > 0 ? { ...updated, ...cleared } : updated;
        });
    }, [fields]);

    // Evaluate a field's displayCondition against current answers
    // displayCondition can be: null (always show), SimpleCondition, or CompoundCondition
    const checkFieldVisible = useCallback((field: QuestionnaireField, currentAnswers: Record<string, unknown>): boolean => {
        const condition = field.displayCondition;
        if (!condition) return true;
        try {
            return evaluateShowIf(condition as ShowIfCondition, currentAnswers);
        } catch {
            return true; // Fail open
        }
    }, []);

    // Sort fields by order
    const sortedFields = useMemo(
        () => [...fields].sort((a, b) => a.order - b.order),
        [fields]
    );

    // Visible fields given current answers
    const visibleFields = useMemo(
        () => sortedFields.filter((field) => checkFieldVisible(field, answers)),
        [sortedFields, answers, checkFieldVisible]
    );

    // Validate required fields (only visible ones)
    const validate = useCallback(() => {
        const newErrors: Record<string, string> = {};

        visibleFields.forEach((field) => {
            if (field.isRequired) {
                const value = answers[field.name];
                if (value === undefined || value === null || value === '') {
                    newErrors[field.name] = `${field.label} is required`;
                }
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [visibleFields, answers]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            // Only submit answers for visible fields
            const visibleFieldNames = new Set(visibleFields.map((f) => f.name));
            const formattedAnswers = Object.entries(answers)
                .filter(([fieldName]) => visibleFieldNames.has(fieldName))
                .map(([fieldName, value]) => ({
                    fieldName,
                    value: String(value), // API expects string values
                }));

            await submitQuestionnaire.mutateAsync({
                applicationId,
                phaseId,
                answers: formattedAnswers,
            });

            toast.success('Questionnaire submitted successfully');
            onSubmitSuccess?.();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to submit questionnaire');
        }
    };

    const renderField = (field: QuestionnaireField) => {
        const value = answers[field.name];
        const error = errors[field.name];

        switch (field.fieldType) {
            case 'TEXT':
            case 'EMAIL':
            case 'PHONE':
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Input
                            id={field.name}
                            type={field.fieldType === 'EMAIL' ? 'email' : field.fieldType === 'PHONE' ? 'tel' : 'text'}
                            placeholder={field.placeholder || ''}
                            value={String(value || '')}
                            onChange={(e) => updateAnswer(field.name, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'TEXTAREA':
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Textarea
                            id={field.name}
                            placeholder={field.placeholder || ''}
                            value={String(value || '')}
                            onChange={(e) => updateAnswer(field.name, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'NUMBER':
            case 'CURRENCY':
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                            {field.fieldType === 'CURRENCY' && <span className="text-gray-400 text-sm">(₦)</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Input
                            id={field.name}
                            type="number"
                            placeholder={field.placeholder || ''}
                            value={String(value || '')}
                            onChange={(e) => updateAnswer(field.name, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'SELECT':
                const selectOptions = field.options || [];
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Select
                            value={String(value || '')}
                            onValueChange={(val) => updateAnswer(field.name, val)}
                        >
                            <SelectTrigger className={error ? 'border-red-500' : ''}>
                                <SelectValue placeholder={field.placeholder || 'Select an option'} />
                            </SelectTrigger>
                            <SelectContent>
                                {selectOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label || option.value.replace(/_/g, ' ')}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'RADIO':
                const radioOptions = field.options || [];
                return (
                    <div key={field.id} className="space-y-2">
                        <Label className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <RadioGroup
                            value={String(value || '')}
                            onValueChange={(val) => updateAnswer(field.name, val)}
                            className="space-y-2"
                        >
                            {radioOptions.map((option) => (
                                <div key={option.value} className="flex items-center space-x-2">
                                    <RadioGroupItem value={option.value} id={`${field.name}-${option.value}`} />
                                    <Label htmlFor={`${field.name}-${option.value}`} className="font-normal cursor-pointer">
                                        {option.label || option.value.replace(/_/g, ' ')}
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'MULTI_SELECT':
                const multiOptions = field.options || [];
                const selectedValues = Array.isArray(value) ? value as string[] : [];
                return (
                    <div key={field.id} className="space-y-2">
                        <Label className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <div className="space-y-2 rounded-md border p-3">
                            {multiOptions.map((option) => (
                                <div key={option.value} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`${field.name}-${option.value}`}
                                        checked={selectedValues.includes(option.value)}
                                        onCheckedChange={(checked) => {
                                            const newValues = checked
                                                ? [...selectedValues, option.value]
                                                : selectedValues.filter((v) => v !== option.value);
                                            updateAnswer(field.name, newValues);
                                        }}
                                    />
                                    <Label htmlFor={`${field.name}-${option.value}`} className="font-normal cursor-pointer">
                                        {option.label || option.value.replace(/_/g, ' ')}
                                    </Label>
                                </div>
                            ))}
                            {multiOptions.length === 0 && (
                                <p className="text-sm text-gray-500">No options available</p>
                            )}
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'CHECKBOX':
                return (
                    <div key={field.id} className="flex items-start space-x-3 space-y-0">
                        <Checkbox
                            id={field.name}
                            checked={Boolean(value)}
                            onCheckedChange={(checked) => updateAnswer(field.name, checked)}
                        />
                        <div className="space-y-1 leading-none">
                            <Label htmlFor={field.name} className="cursor-pointer">
                                {field.label}
                                {field.isRequired && <span className="text-red-500 ml-1">*</span>}
                            </Label>
                            {field.description && (
                                <p className="text-sm text-gray-500">{field.description}</p>
                            )}
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            case 'DATE':
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Input
                            id={field.name}
                            type="date"
                            value={String(value || '')}
                            onChange={(e) => updateAnswer(field.name, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );

            default:
                // Fallback to text input
                return (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.name} className="flex items-center gap-1">
                            {field.label}
                            {field.isRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {field.description && (
                            <p className="text-sm text-gray-500">{field.description}</p>
                        )}
                        <Input
                            id={field.name}
                            placeholder={field.placeholder || ''}
                            value={String(value || '')}
                            onChange={(e) => updateAnswer(field.name, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                );
        }
    };

    if (fields.length === 0) {
        return (
            <Card>
                <CardContent className="py-8 text-center">
                    <p className="text-gray-500">No questions to answer for this phase.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{phaseName}</CardTitle>
                <CardDescription>
                    Please complete all required fields to proceed with your application.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {visibleFields.map((field) => renderField(field))}

                    <div className="flex justify-end pt-4">
                        <Button
                            type="submit"
                            disabled={submitQuestionnaire.isPending}
                            className="min-w-32"
                        >
                            {submitQuestionnaire.isPending ? 'Submitting...' : 'Submit Answers'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
