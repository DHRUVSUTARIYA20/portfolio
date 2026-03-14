import "./styles/Monitor3D.css";

interface Monitor3DProps {
  imageSrc: string;
}

const Monitor3D = ({ imageSrc }: Monitor3DProps) => {
  return (
    <div className="monitor-wrapper">
      <div className="monitor-container">
        <div className="monitor-bezel">
          <div className="monitor-screen">
            <img src={imageSrc} alt="Project screenshot" />
          </div>
          <div className="monitor-notch"></div>
        </div>
        <div className="monitor-stand"></div>
        <div className="monitor-base"></div>
      </div>
    </div>
  );
};

export default Monitor3D;
