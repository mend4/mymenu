/**
 * Protótipo: Cardápio digital com envio para WhatsApp
 * 
 * Como testar rápido:
 * 1) Crie um novo projeto Vite React: `npm create vite@latest mymenu -- --template react`
 * 2) Copie este arquivo para `src/App.jsx` substituindo o existente.
 * 3) (Opcional) Configure Tailwind se quiser o estilo exatamente igual. Se não, o componente usa classes Tailwind;
 *    para testar sem Tailwind, adicione estilos mínimos no index.css ou remova as classes e use seu CSS.
 * 4) Rode `npm install` e `npm run dev`.
 *
 * O componente abaixo implementa:
 * - Lista de produtos (dados de exemplo)
 * - Carrinho com quantidade, subtotal e total
 * - Geração de link para WhatsApp (wa.me) com mensagem pronta
 * - Persistência do carrinho no localStorage
 * - Botão para copiar a mensagem e abrir o WhatsApp
 *
 * Observações:
 * - Para envio automático sem abrir o cliente do usuário, é necessário usar a API do WhatsApp Business (não usado aqui).
 * - Substitua `PHONE_NUMBER` pela sua conta (ex.: 5511999999999).
 */

import React, { useState, useEffect } from 'react';

const PHONE_NUMBER = '5519999711410'; // coloque o telefone do estabelecimento aqui (DDD + número, sem +)

const sampleProducts = [
  { id: 1, name: 'Baguete de Metro (1m)', price: 22.5, description: 'Baguete fresquinha para coffee break', img: '' },
  { id: 2, name: 'Pão de Queijo - Unidade', price: 2.5, description: 'Pão de queijo quentinho', img: '' },
  { id: 3, name: 'Coxinha Média', price: 6.0, description: 'Coxinha recheada de frango', img: '' },
  { id: 4, name: 'Refrigerante 350ml', price: 6.5, description: 'Lata gelada', img: '' },
];

function currencyBR(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function App() {
  const [products] = useState(sampleProducts);
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem('cart_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    localStorage.setItem('cart_v1', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (productId) => {
    setCart((c) => ({ ...c, [productId]: (c[productId] || 0) + 1 }));
  };

  const removeFromCart = (productId) => {
    setCart((c) => {
      const next = { ...c };
      if (!next[productId]) return next;
      next[productId] -= 1;
      if (next[productId] <= 0) delete next[productId];
      return next;
    });
  };

  const clearCart = () => {
    setCart({});
  };

  const items = Object.entries(cart).map(([id, qty]) => {
    const p = products.find((x) => x.id === +id);
    return { ...p, qty };
  });

  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);

  function buildMessage() {
    if (items.length === 0) return 'Olá! Gostaria de fazer um pedido, mas o carrinho está vazio.';
    const lines = [];
    lines.push('Olá! Gostaria de fazer este pedido:');
    lines.push('');
    items.forEach((it) => {
      lines.push(`${it.qty}x ${it.name} - ${currencyBR(it.price)} (subtotal: ${currencyBR(it.price * it.qty)})`);
    });
    lines.push('');
    lines.push(`Total: ${currencyBR(subtotal)}`);
    if (customerName.trim()) lines.push(`Nome: ${customerName.trim()}`);
    if (notes.trim()) lines.push(`Observações: ${notes.trim()}`);
    lines.push('');
    lines.push('Obrigado!');
    return lines.join('\n');
  }

  const message = buildMessage();

  const encodedMessage = encodeURIComponent(message);
  const waLink = `https://wa.me/${PHONE_NUMBER}?text=${encodedMessage}`;

  const openWhatsApp = () => {
    if (items.length === 0) return alert('Adicione itens ao carrinho antes de finalizar.');
    window.open(waLink, '_blank');
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      alert('Mensagem copiada para a área de transferência!');
    } catch (e) {
      alert('Não foi possível copiar automaticamente. Selecione e copie manualmente.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto bg-white shadow rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Menu */}
        <div className="md:col-span-2">
          <h1 className="text-2xl font-bold mb-4">Cardápio Digital</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <div key={p.id} className="border rounded p-3 flex flex-col">
                <div className="flex-1">
                  <h2 className="font-semibold">{p.name}</h2>
                  <p className="text-sm text-gray-600">{p.description}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-medium">{currencyBR(p.price)}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => addToCart(p.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded shadow-sm"
                    >
                      + Adicionar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Carrinho */}
        <aside className="bg-gray-100 p-4 rounded-md">
          <h2 className="font-semibold text-lg">Carrinho</h2>
          <div className="mt-3 space-y-3">
            {items.length === 0 && <p className="text-sm text-gray-600">Seu carrinho está vazio.</p>}
            {items.map((it) => (
              <div key={it.id} className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{it.name}</div>
                  <div className="text-sm text-gray-600">{it.qty} x {currencyBR(it.price)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => removeFromCart(it.id)} className="px-2 py-1 rounded bg-gray-300">-</button>
                  <div className="font-medium">{currencyBR(it.price * it.qty)}</div>
                </div>
              </div>
            ))}

            <div className="border-t pt-3">
              <div className="flex justify-between font-semibold">Subtotal: <span>{currencyBR(subtotal)}</span></div>
            </div>

            <div className="mt-2">
              <label className="text-sm">Nome (opcional)</label>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Ex.: Maria" className="w-full mt-1 p-2 rounded border" />
            </div>

            <div className="mt-2">
              <label className="text-sm">Observações (opcional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full mt-1 p-2 rounded border" placeholder="Ex.: Sem cebola"></textarea>
            </div>

            <div className="flex gap-2 mt-3">
              <button onClick={openWhatsApp} className="flex-1 py-2 rounded bg-green-600 text-white font-semibold">Finalizar no WhatsApp</button>
              <button onClick={copyMessage} className="px-4 py-2 rounded border">Copiar Mensagem</button>
            </div>

            <button onClick={clearCart} className="w-full mt-2 text-sm text-red-600">Limpar carrinho</button>

            <div className="mt-3 text-xs text-gray-500">Ao clicar em "Finalizar no WhatsApp" você será redirecionado ao WhatsApp com a mensagem pronta. Para envio automático sem abrir o WhatsApp é necessário integrar a API oficial do WhatsApp Business.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
