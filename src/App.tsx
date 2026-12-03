import { use, useEffect, useState } from "react";
import "./style.css"

export default function App() {

  const [parkings, setParkings] = useState([
    { timeOut: 0 },
    { timeOut: 0 },
    { timeOut: 0 }
  ])

  const [reject, setReject] = useState(0)
  const [carsApproved, setCarsApproved] = useState(0)
  const JobProcent = (parkings.filter((parking) => parking.timeOut > 0).length / parkings.length) * 100
  const [pribil, setPribil] = useState(0)
  const [nePribil, setNePribil] = useState(0)
  const mezdy = pribil - nePribil

  const BuyParking = () => {
    if (pribil >= 100)
    {
      parkings.push({ timeOut: 0 })
      setPribil(prev => prev-100)
    }
  }

  const Tick = () => {
    setNePribil(prev => prev - 20 * parkings.length)

    setParkings((prev) => {

      let actualInfo = prev

      actualInfo = actualInfo.map((item) =>
        item.timeOut > 0 ? { ...item, timeOut: item.timeOut - 1 } : { ...item }
      )

      const freeIndex = actualInfo.findIndex(item => item.timeOut === 0)

      if (freeIndex !== -1) {
        
        setCarsApproved(prev => prev + 1)
          actualInfo = actualInfo.map((item, i) => {
            console.log(i)
            if (i === freeIndex) {

              setPribil(prev => prev + 300)
              return { ...item, timeOut: Math.round(Math.random() * 5) + 5 }
              
            }
            else {
              return { ...item }
            }
          }
        )
      }
      else {
        setReject(rej => rej + 1)
      }


      return actualInfo
    })

  }

  useEffect(() => {

    const idTimer = setInterval(Tick, 1000)

    return () => clearInterval(idTimer)

  }, [])




  return (
    <>
      <div className='main'>
        <div>
          <h1>{JobProcent} %</h1>
          <h1>{pribil}</h1>
          <h1>{nePribil}</h1>
          <h1>{mezdy}</h1>
        </div>
        {parkings.map((item, key) =>
          <div key={key} className="parking">
            <p>Место парковки</p>
            <h3>{item.timeOut}</h3>
            <p style={{ color: item.timeOut ? "yellow" : "green" }}>{item.timeOut ? "Занято" : "Свободно"}</p>
          </div>
        )}
        
      </div>
    </>
  );
}