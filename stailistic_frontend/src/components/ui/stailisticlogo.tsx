import Link from 'next/link';

interface stailistics {
    isButton : boolean,
    href? : string,
}; 
const userId = 2;
export default function StailisticLogo({isButton, href}: stailistics) {
    const logoLink = (href !== undefined && href.length > 1)? href : "/";
   
    return(
        (isButton) ? 
        <Link href={logoLink}>
            <StailisticText/>
        </Link>
        : <StailisticText/>
    );
    

}
function StailisticText(){
    return(
        <div>
            <span className="flex flex-row select-none">
                <p className="stailistic-st">ST</p>
                <p className="stailistic-ai">AI</p>
                <p className="stailistic-listic">LISTIC</p>
            </span>
        </div>
    );
}
