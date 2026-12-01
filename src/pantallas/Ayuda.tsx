import { Link } from 'react-router-dom';

const PREGUNTAS: { p: string; r: string }[] = [
  { p: '¿Qué es una cuenta?', r: 'Es dónde está físicamente la plata: un banco, una billetera o efectivo. Cada cuenta es de una persona. Si la marcás como "Privada", solo la ves vos; si no, la otra persona la ve (pero solo lo que corresponde a metas de los dos).' },
  { p: '¿Qué es una meta?', r: 'Es algo que quieren juntar, como "Mudanza". Las metas "conjuntas" las ven y las alimentan los dos. Las metas "personales" son privadas: solo las ves vos. Cada aporte indica a qué meta va y en qué cuenta quedó la plata.' },
  { p: '¿Qué es "sin asignar"?', r: 'Es la plata de una cuenta que todavía no pertenece a ninguna meta. Aparece cuando corregís el saldo de una cuenta ("Ajustar saldo"). Desde "Aportar", podés asignarla a una meta sin mover la plata de lugar.' },
  { p: '¿Cómo se reparten los gastos?', r: 'Cada categoría (alquiler, súper, luz...) tiene un porcentaje de reparto entre los dos, que se cambia en la pantalla Casa. Al cargar un gasto se usa ese porcentaje, y podés cambiarlo solo para ese gasto. Quien paga queda como "pagó"; la app calcula lo que le toca a cada uno.' },
  { p: '¿Qué es saldar?', r: 'Es registrar que uno le pagó al otro lo que le debía por los gastos. "Saldar" no borra nada: agrega un pago que baja la deuda, así queda todo anotado.' },
  { p: '¿Qué ve la otra persona?', r: 'Ve las metas conjuntas, los gastos de la casa, los pagos y las cuentas que no son privadas. No ve tus metas personales, tus cuentas privadas ni la plata que tengas asignada a lo tuyo. Eso lo garantiza la base de datos, no solo la pantalla.' },
  { p: '¿Cómo cargo algo rápido?', r: 'Tocá el botón + (abajo a la derecha): "Nuevo aporte" para sumar plata a una meta y "Nuevo gasto" para anotar un gasto de la casa. Los formularios ya vienen con tu nombre, la fecha de hoy y tu última cuenta.' },
  { p: '¿Me equivoqué al cargar algo?', r: 'Podés borrar lo que cargaste vos (aportes en el detalle de la meta y gastos en la pantalla Gastos). Lo que cargó la otra persona solo lo puede borrar ella.' },
];

export default function Ayuda() {
  return (
    <section>
      <h1>Cómo se usa la app</h1>
      <p className="ayuda">Tocá una pregunta para ver la respuesta. Si querés empezar de cero, andá a <Link to="/">Inicio</Link> y seguí los primeros pasos.</p>
      {PREGUNTAS.map((x) => (
        <details className="tarjeta pregunta" key={x.p}>
          <summary>{x.p}</summary>
          <p>{x.r}</p>
        </details>
      ))}
    </section>
  );
}
