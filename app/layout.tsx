import './style.css';
import { BirthdayMotion } from './birthday-motion';
import { WindPetals } from './wind-petals';
import type { Metadata } from 'next';
export const metadata: Metadata = {title:'A little surprise', robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body><BirthdayMotion>{children}<WindPetals/></BirthdayMotion></body></html>;
}