// event handling in react`
// import React from 'react'

// const Button = () => {
//   return(
//     <button onClick={() => alert("you clicked me")}>Click me</button>
//   )
// }

// const App = () => {

//   return (
//     <div>
//       <Button />
//     </div>
//   )
// }

// export default App

// another example of event handling in react

// import React from 'react'

// const copyHandler = () => {
//   alert("you copied some text")
// }

// const Copy = () => {
//   return (
//     <p onCopy={copyHandler}>
//       Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum facilis
//       pariatur cupiditate architecto, excepturi veritatis, ex atque sequi est
//       tempora qui maiores perferendis quisquam. Consequuntur laudantium magnam
//       maxime sit facere?
//     </p>
//   );
// };

// const App = () => {
//   return (
//     <div>
//       <Copy />
//     </div>
//   )
// }

// export default App

import React from "react";

const MoveHandler = () => {
  alert("you moved your mouse on the paragraph");
};

const Move = () => {
  return (
    <p onMouseMove={MoveHandler}>
      Lorem, ipsum dolor sit amet consectetur adipisicing elit. Maxime, placeat
      eveniet ducimus rerum nisi reiciendis ad necessitatibus! Esse voluptates
      nulla obcaecati. Vero autem maxime culpa aspernatur fuga, doloremque a sit.
    </p>
  );
};

const App = () => {
  return (
    <div>
      <Move />
    </div>
  );
};

export default App;


<!-- state is way to store and manage data that can change over time and affects how the component render. we define state using the useSate hood, which allows you to set and initial value and provides a way to update that state -->


<!-- hooks are a new - they let you to use srate and other react features without writing a class -->