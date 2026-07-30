head -n -3 src/components/SubjectiveView.tsx > temp.tsx
cat << 'INNEREOF' >> temp.tsx
      </div>
    </div>
  );
};
INNEREOF
mv temp.tsx src/components/SubjectiveView.tsx
