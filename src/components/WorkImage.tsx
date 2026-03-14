import { useState } from "react";
import { MdArrowOutward } from "react-icons/md";
import Monitor3D from "./Monitor3D";

interface Props {
  image: string;
  alt?: string;
  video?: string;
  link?: string;
}

const WorkImage = (props: Props) => {
  const [isVideo, setIsVideo] = useState(false);
  const [video, setVideo] = useState("");
  const handleMouseEnter = async () => {
    if (props.video) {
      setIsVideo(true);
      const response = await fetch(`src/assets/${props.video}`);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      setVideo(blobUrl);
    }
  };

  return (
    <div className="work-image">
      <div className="work-image-in" data-cursor={"disable"}>
        {props.link && (
          <a
            href={props.link}
            target="_blank"
            rel="noopener noreferrer"
            className="work-link"
          >
            <MdArrowOutward />
          </a>
        )}
        <Monitor3D imageSrc={props.image} />
      </div>
    </div>
  );
};

export default WorkImage;
