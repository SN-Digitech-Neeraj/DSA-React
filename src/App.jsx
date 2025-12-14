import React from 'react'
import Bubble_Sort from './DSA/Bubble_Sort'
import Selection_Sort from './DSA/Selection_Sort'
import Heap_Sort from './DSA/Heap_Sort'
import Merge_Sort from './DSA/Merge_Sort'
import Insertion_Sort from './DSA/Insertion_Sort'
import Quick_Sort from './DSA/Quick_Sort'
import Counting_Sort from './DSA/Counting_Sort'
import Radix_Sort from './DSA/Radix_Sort'

function App() {
  return (
    <div>
      <Insertion_Sort/>
      <Bubble_Sort/>
      <Selection_Sort/>
      <Merge_Sort/>
      <Quick_Sort/>
      <Heap_Sort/>
      <Counting_Sort/>
      <Radix_Sort/>
    </div>
  )
}

export default App
