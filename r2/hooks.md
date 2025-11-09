import { useState } from "react"

const App = () => {

  const [count, setCount] = useState(0)

const increment = () => {
    setCount(count + 1)
  }

const decrement = () => {
    if (count > 0) {
      setCount(count - 1)
    } else {
      alert("Count cannot be less than zero")
    }
  }

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
    </div>
  )
}

export default App


<!-- another example -->


import { useState } from "react"

const App = () => {

  const [friends , setFriends] = useState(['pathum', 'nuwan', 'kavindu'])

  const AddFriend = () => {
    const newFriend = prompt("Enter your friend's name:")
    setFriends([...friends, newFriend])
  }
  return (
    <div>
      {friends.map((friend, index) => (
        <h1 key={index}>{friend}</h1>
      ))}

      <button onClick={AddFriend}>Add friend</button>
      <button onClick={() => setFriends([])}>Remove all friends</button>
    </div>
  )
}

export default App



<!-- another example -->
import { useState } from "react"



const App = () => {

  const [movie, setMovie] = useState({
    title: "Inception",
    director: "Christopher Nolan",
    year: 2010,
    ratings: 10
  })


  const updateRatings = () => {
    setMovie({
      ...movie,
      ratings: movie.ratings + 1
    })
  }

  return (
    <div>
      <p>Title: {movie.title}</p>
      <p>Director: {movie.director}</p>
      <p>Year: {movie.year}</p>
      <p>Ratings: {movie.ratings}</p>

      <button onClick={updateRatings}>Update ratings</button>
    </div>
  )
}
  
export default App



<!-- child to parent -->

import React from 'react'
import Increment from './components/Increment.jsx'
import Decrement from './components/Decrement.jsx';

const App = () => {
  const [count , setCount] = React.useState(0);
  return (
    <div>
      <Increment count={count} onClickHandler = {() => setCount(count + 1)}/>
      <Decrement count={count} onClickHandler = {() => setCount(count - 1)}/>
    </div>
  )
}

export default App




<!-- increment.jsx and decrement -->
import React from 'react'

const Increment = ({ count, onClickHandler }) => {
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={onClickHandler}>Increment</button>
    </div>
  )
}

export default Increment


import React from 'react'

const Decrement = ({count, onClickHandler}) => {
  return (
    <div>
      <button onClick={onClickHandler}>Decrement</button>
    </div>
  )
}

export default Decrement



<!--  -->

import React, { use } from 'react'
import { useState , useEffect} from 'react';

const InputChange = () => {

  const [name ,setName] = useState(() => {
    const saveName  = localStorage.getItem("name")
    return saveName ? JSON.parse(saveName) : ""
  })


  useEffect(() => {
    localStorage.setItem("name", JSON.stringify(name))
  }, [name])

  const handleChange = (e) => {
    setName(e.target.value)
  }

  const clearName = () => {
    setName("")
  }




  return (
    <div>
      <h2>Your name is : {name}</h2>
      <input type="text" value={name} placeholder='enter your name' onChange={handleChange} />
      <button onClick={clearName}>Clear name</button>
    </div>
  )
}

export default InputChange



import InputChange from "./components/InputChange"
import React from 'react'

const App = () => {
  
  return (
    <div>
      <InputChange />
    </div>
  )
}

export default App





