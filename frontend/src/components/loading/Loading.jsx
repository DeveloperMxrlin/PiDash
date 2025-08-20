import "./Loading.css";

export default function Loading({className = ""}){
    return (
        <div className={`loading-page ${className}`}>
            <div className="loading-box">
                <div className="circle"></div>
                <h1>Loading...</h1>
                <h2>Preparing your data...</h2>
            </div>
        </div>
    );
}