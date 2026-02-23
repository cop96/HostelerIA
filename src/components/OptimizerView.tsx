import React, { useState, useEffect } from 'react';
import { Send, Sparkles, AlertCircle, CheckCircle2, Copy, BarChart3, ChevronRight, Loader2, Compass } from 'lucide-react';

import { supabase } from '../lib/supabase';

interface OptimizerViewProps {
    user: any;
}

const OptimizerView: React.FC<OptimizerViewProps> = ({ user }) => {
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ analysis: string; optimized: string } | null>(null);
    const [quota, setQuota] = useState<{ used: number; limit: number }>({ used: 0, limit: 5 });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchProfile();
    }, [user.id]);

    const fetchProfile = async () => {
        const { data, error: _error } = await supabase
            .from('profiles')
            .select('prompts_used, prompt_limit')
            .eq('id', user.id)
            .single();

        if (data) {
            setQuota({ used: data.prompts_used, limit: data.prompt_limit });
        }
    };

    const handleProcess = async () => {
        if (quota.used >= quota.limit) {
            setError('Límite alcanzado');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // In a real app, we would call the AI API here.
            // For this demo, we'll simulate the AI Mentor response.
            await new Promise(resolve => setTimeout(resolve, 2000));

            const analysis = `He analizado tu propuesta para una ${prompt.substring(0, 20)}... 
      
Desde una perspectiva de hospitalidad de alto nivel, tu prompt inicial carece de especificidad en el tono de servicio. He añadido capas de personalización enfocadas en la 'anticipación de necesidades', un pilar del lujo. Esto mejorará la conversión al hacer que el cliente se sienta comprendido antes de llegar.`;

            const optimized = `Actúa como un Concierge de un hotel boutique de 5 estrellas. Tu objetivo es redactar una respuesta para un cliente que pregunta por ${prompt}, asegurando un tono de suma cortesía, elegancia y proactividad. Estructura la respuesta con: 1. Saludo cálido, 2. Resolución de la duda, 3. Sugerencia proactiva de valor añadido, 4. Cierre sofisticado.`;

            // Update Database
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ prompts_used: quota.used + 1 })
                .eq('id', user.id);

            if (updateError) throw updateError;

            const { error: historyError } = await supabase
                .from('prompts_history')
                .insert({
                    user_id: user.id,
                    original_prompt: prompt,
                    analysis,
                    optimized_prompt: optimized
                });

            if (historyError) throw historyError;

            setResult({ analysis, optimized });
            setQuota(prev => ({ ...prev, used: prev.used + 1 }));
        } catch (err: any) {
            setError('Error al procesar el prompt. Inténtalo de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (result) {
            navigator.clipboard.writeText(result.optimized);
            alert('¡Copiado al portapapeles!');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Input & Mentor Box */}
            <div className="lg:col-span-1 space-y-6">
                <div className="card bg-navy text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Sparkles size={80} />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-terracotta text-sm font-bold uppercase tracking-widest mb-2">Mentor IA Turística</h3>
                        <p className="text-sm italic leading-relaxed text-sand/90">
                            "Hola, soy tu Mentor. Mi misión no es solo pulir tus textos, sino enseñarte la arquitectura estratégica detrás de un negocio turístico rentable. Cada instrucción es una oportunidad para elevar la experiencia del huésped."
                        </p>
                    </div>
                </div>

                <div className="card">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold flex items-center gap-2"><BarChart3 size={18} className="text-forest" /> Cuota de Uso</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${quota.used >= quota.limit ? 'bg-red-100 text-red-600' : 'bg-sand text-forest'}`}>
                            {quota.used} / {quota.limit} Prompts
                        </span>
                    </div>
                    <div className="w-full bg-sand rounded-full h-2 mb-2">
                        <div
                            className={`h-2 rounded-full transition-all duration-500 ${quota.used >= quota.limit ? 'bg-red-500' : 'bg-forest'}`}
                            style={{ width: `${Math.min((quota.used / quota.limit) * 100, 100)}%` }}
                        ></div>
                    </div>
                    <p className="text-[10px] text-text-muted text-center uppercase tracking-tighter">Tu progreso es el éxito de tu negocio</p>
                </div>

                <div className="card">
                    <h3 className="font-bold mb-4">¿Qué quieres optimizar hoy?</h3>
                    <div className="form-group mb-4">
                        <textarea
                            className="form-input min-h-[150px] resize-none text-sm"
                            placeholder="Ej: Escribe un email para un cliente que canceló su reserva..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            disabled={loading || quota.used >= quota.limit}
                        ></textarea>
                    </div>

                    {error === 'Límite alcanzado' && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-md border border-red-100 mb-4 animate-pulse">
                            <AlertCircle size={20} />
                            <span className="font-bold">Límite alcanzado</span>
                        </div>
                    )}

                    <button
                        className="btn btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleProcess}
                        disabled={loading || !prompt || quota.used >= quota.limit}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} /> Optimizar Prompt</>}
                    </button>
                </div>
            </div>

            {/* Right Column: Results Area */}
            <div className="lg:col-span-2">
                {!result && !loading && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white/50 rounded-lg border-2 border-dashed border-sand">
                        <div className="bg-sand p-6 rounded-full mb-6">
                            <Compass size={48} className="text-forest opacity-40" />
                        </div>
                        <h3 className="text-xl text-navy font-bold mb-2">Esperando tu instrucción...</h3>
                        <p className="text-text-muted max-w-sm">
                            Describe tu idea a la izquierda y tu mentor analizará los beneficios estratégicos antes de entregarte el prompt perfecto.
                        </p>
                    </div>
                )}

                {loading && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-lg border border-sand shadow-sm">
                        <Loader2 size={48} className="text-terracotta animate-spin mb-6" />
                        <h3 className="text-xl text-navy font-bold mb-2">Analizando potencial estratégico...</h3>
                        <p className="text-text-muted">El Mentor está refinando tu visión empresarial.</p>
                    </div>
                )}

                {result && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="card border-l-4 border-terracotta">
                            <h3 className="flex items-center gap-2 mb-4 text-terracotta font-bold italic">
                                <ChevronRight size={18} /> Análisis Pedagógico
                            </h3>
                            <div className="text-sm text-text leading-relaxed whitespace-pre-wrap">
                                {result.analysis}
                            </div>
                        </div>

                        <div className="card bg-forest text-white">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="flex items-center gap-2 text-sand font-bold">
                                    <CheckCircle2 size={18} /> Prompt Optimizado
                                </h3>
                                <button
                                    onClick={copyToClipboard}
                                    className="p-2 hover:bg-white/10 rounded-md transition-colors text-white/80 hover:text-white"
                                    title="Copiar prompt"
                                >
                                    <Copy size={18} />
                                </button>
                            </div>
                            <div className="bg-navy/30 p-4 rounded border border-white/10 text-sand-light font-mono text-xs leading-relaxed">
                                {result.optimized}
                            </div>
                            <div className="mt-4 flex justify-end">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-terracotta">Listo para usar</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OptimizerView;
