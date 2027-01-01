const PASSO_A_PASSO = [
  ['Você chama', 'Manda um oi no WhatsApp.'],
  ['Diagnóstico grátis', 'A gente entende onde a sua empresa quer chegar.'],
  ['Plano', 'Mostramos o que fazer e o pacote que se encaixa.'],
]

const DUVIDAS = [
  ['O que é o diagnóstico?', 'É a conversa para entender o objetivo da sua empresa, como aparecer mais, e montar o que vamos fazer para chegar lá.'],
  ['Em quanto tempo a página fica pronta?', 'Em até 24 horas, contadas a partir do momento em que fechamos.'],
  ['Como funcionam as redes sociais?', 'A gente capta em um único dia o conteúdo do mês inteiro da sua empresa, edita e acompanha os resultados.'],
  ['Quanto custa?', 'Depende do seu objetivo. No diagnóstico a gente indica o pacote que se encaixa.'],
]

/** O que acontece depois do clique e as dúvidas mais comuns. */
export default function Duvidas() {
  return (
    <section className="duvidas">
      <h2>Como funciona.</h2>
      <ol>
        {PASSO_A_PASSO.map(([t, d]) => (
          <li key={t}>
            <b>{t}</b>
            <span>{d}</span>
          </li>
        ))}
      </ol>
      {DUVIDAS.map(([p, r]) => (
        <details key={p}>
          <summary>{p}</summary>
          <p>{r}</p>
        </details>
      ))}
    </section>
  )
}
